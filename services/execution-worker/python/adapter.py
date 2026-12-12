"""
AlgoVerse Python Execution Adapter - Main Adapter
Implements the LanguageAdapter interface for Python execution with tracing
"""
import asyncio
import json
import os
import sys
import uuid
import subprocess
import tempfile
import shutil
from datetime import datetime
from typing import Any, Dict, List, Optional, Union
from dataclasses import dataclass, asdict
from pathlib import Path

import redis

from tracer import AdvancedTracer, TraceConfig, ExecutionTracer
from serializer import TraceSerializer, ATPEventSerializer, SerializationConfig
from recognizer import StructureRecognizer


@dataclass
class AdapterConfig:
    python_version: str = "3.11"
    virtual_env_path: Optional[str] = None
    working_directory: str = "/workspace"
    max_execution_time_ms: int = 30000
    max_memory_mb: int = 512
    enable_tracing: bool = True
    trace_config: Optional[TraceConfig] = None
    pip_packages: List[str] = None
    environment_variables: Dict[str, str] = None


class PythonAdapter:
    def __init__(self, config: Optional[AdapterConfig] = None):
        self.config = config or AdapterConfig()
        self.python_executable = self._find_python()
        self.venv_path = self.config.virtual_env_path
        self.initialized = False
        self.execution_tracer = ExecutionTracer(self.config.trace_config)

    def _find_python(self) -> str:
        for version in [f"python{self.config.python_version}", "python3", "python"]:
            try:
                result = subprocess.run([version, "--version"], capture_output=True, timeout=5)
                if result.returncode == 0:
                    return version
            except (FileNotFoundError, subprocess.TimeoutExpired):
                continue
        raise RuntimeError("No suitable Python interpreter found")

    def _create_virtual_env(self) -> str:
        if self.venv_path and os.path.exists(self.venv_path):
            return self.venv_path

        venv_path = tempfile.mkdtemp(prefix="algoverse_venv_")
        subprocess.run([self.python_executable, "-m", "venv", venv_path], check=True)
        self.venv_path = venv_path
        return venv_path

    def _get_venv_python(self) -> str:
        if self.venv_path:
            if sys.platform == "win32":
                return os.path.join(self.venv_path, "Scripts", "python.exe")
            return os.path.join(self.venv_path, "bin", "python")
        return self.python_executable

    def _get_venv_pip(self) -> str:
        if self.venv_path:
            if sys.platform == "win32":
                return os.path.join(self.venv_path, "Scripts", "pip.exe")
            return os.path.join(self.venv_path, "bin", "pip")
        return "pip"

    async def initialize(self) -> None:
        if self.initialized:
            return

        if self.config.virtual_env_path or self.config.pip_packages:
            self._create_virtual_env()

        if self.config.pip_packages:
            pip = self._get_venv_pip()
            for package in self.config.pip_packages:
                subprocess.run([pip, "install", package], check=True, capture_output=True)

        os.makedirs(self.config.working_directory, exist_ok=True)
        self.initialized = True

    async def execute(
        self,
        code: str,
        input_data: Any = None,
        algorithm_name: str = "unknown",
        algorithm_category: str = "other",
        trace: bool = True,
    ) -> Dict[str, Any]:
        if not self.initialized:
            await self.initialize()

        trace_id = str(uuid.uuid4())

        if trace and self.config.enable_tracing:
            result = self.execution_tracer.trace_execution(
                code=code,
                input_data=input_data,
                algorithm_name=algorithm_name,
                algorithm_category=algorithm_category,
            )
            result["trace_id"] = trace_id
            result["output"] = result.get("metadata", {}).get("output")
            return result
        else:
            return await self._execute_without_trace(code, input_data, trace_id)

    async def _execute_without_trace(
        self,
        code: str,
        input_data: Any,
        trace_id: str,
    ) -> Dict[str, Any]:
        python = self._get_venv_python()

        with tempfile.NamedTemporaryFile(mode="w", suffix=".py", delete=False) as f:
            f.write(code)
            script_path = f.name

        try:
            env = os.environ.copy()
            if self.config.environment_variables:
                env.update(self.config.environment_variables)
            env["PYTHONPATH"] = self.config.working_directory
            env["PYTHONUNBUFFERED"] = "1"

            proc = await asyncio.create_subprocess_exec(
                python, script_path,
                stdin=asyncio.subprocess.PIPE,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=env,
                cwd=self.config.working_directory,
            )

            input_json = json.dumps(input_data) if input_data is not None else ""
            try:
                stdout, stderr = await asyncio.wait_for(
                    proc.communicate(input=input_json.encode()),
                    timeout=self.config.max_execution_time_ms / 1000,
                )
            except asyncio.TimeoutError:
                proc.kill()
                await proc.wait()
                return {
                    "trace_id": trace_id,
                    "status": "timeout",
                    "error": f"Execution timed out after {self.config.max_execution_time_ms}ms",
                    "output": None,
                }

            output = None
            if stdout:
                try:
                    output = json.loads(stdout.decode())
                except json.JSONDecodeError:
                    output = stdout.decode()

            return {
                "trace_id": trace_id,
                "status": "completed" if proc.returncode == 0 else "failed",
                "exit_code": proc.returncode,
                "output": output,
                "stdout": stdout.decode() if stdout else "",
                "stderr": stderr.decode() if stderr else "",
                "error": stderr.decode() if stderr and proc.returncode != 0 else None,
            }

        finally:
            os.unlink(script_path)

    async def trace_execution(
        self,
        code: str,
        input_data: Any,
        algorithm_name: str = "unknown",
        algorithm_category: str = "other",
        trace_config: Optional[TraceConfig] = None,
    ) -> Dict[str, Any]:
        if not self.initialized:
            await self.initialize()

        trace_id = str(uuid.uuid4())

        tracer = AdvancedTracer(
            trace_id=trace_id,
            algorithm_name=algorithm_name,
            algorithm_category=algorithm_category,
            source_code=code,
            input_data=input_data,
            config=trace_config or self.config.trace_config,
        )

        tracer.start()

        try:
            local_vars = {"input_data": input_data}
            exec(code, local_vars, local_vars)
            output = local_vars.get("output", local_vars.get("result", None))
        except Exception as e:
            tracer.error = str(e)
            output = None
        finally:
            tracer.stop()

        trace_doc = tracer.get_trace_document()
        trace_doc["output"] = output
        trace_doc["trace_id"] = trace_id

        return trace_doc

    async def install_packages(self, packages: List[str]) -> bool:
        if not self.initialized:
            await self.initialize()

        pip = self._get_venv_pip()
        for package in packages:
            result = subprocess.run([pip, "install", package], capture_output=True)
            if result.returncode != 0:
                return False
        return True

    async def get_python_version(self) -> str:
        python = self._get_venv_python()
        result = subprocess.run([python, "--version"], capture_output=True, text=True)
        return result.stdout.strip()

    async def shutdown(self) -> None:
        if self.venv_path and os.path.exists(self.venv_path):
            shutil.rmtree(self.venv_path, ignore_errors=True)
        self.initialized = False


class PythonExecutionWorker:
    def __init__(self, redis_url: str = "redis://localhost:6379/0"):
        self.redis_url = redis_url
        self.redis_client = None
        self.adapter = PythonAdapter()
        self.running = False

    async def start(self):
        self.redis_client = redis.Redis.from_url(self.redis_url)
        await self.adapter.initialize()
        self.running = True

        while self.running:
            try:
                job_data = await self._fetch_job()
                if job_data:
                    await self._process_job(job_data)
            except Exception as e:
                print(f"Worker error: {e}")
                await asyncio.sleep(1)

    async def _fetch_job(self) -> Optional[Dict]:
        result = await self.redis_client.brpop("algoverse:jobs:queue", timeout=5)
        if result:
            _, job_json = result
            return json.loads(job_json)
        return None

    async def _process_job(self, job_data: Dict):
        trace_id = job_data.get("trace_id", str(uuid.uuid4()))
        job_type = job_data.get("type", "execute")

        try:
            if job_type == "execute":
                result = await self.adapter.execute(
                    code=job_data["code"],
                    input_data=job_data.get("input"),
                    algorithm_name=job_data.get("algorithm_name", "unknown"),
                    algorithm_category=job_data.get("algorithm_category", "other"),
                    trace=job_data.get("trace", True),
                )
            elif job_type == "trace":
                result = await self.adapter.trace_execution(
                    code=job_data["code"],
                    input_data=job_data.get("input"),
                    algorithm_name=job_data.get("algorithm_name", "unknown"),
                    algorithm_category=job_data.get("algorithm_category", "other"),
                    trace_config=TraceConfig(**job_data.get("trace_config", {})) if job_data.get("trace_config") else None,
                )
            else:
                result = {"error": f"Unknown job type: {job_type}"}

            result["trace_id"] = trace_id
            result["job_id"] = job_data.get("job_id")

            await self._publish_result(trace_id, result)

        except Exception as e:
            error_result = {
                "trace_id": trace_id,
                "job_id": job_data.get("job_id"),
                "status": "failed",
                "error": str(e),
            }
            await self._publish_result(trace_id, error_result)

    async def _publish_result(self, trace_id: str, result: Dict):
        await self.redis_client.publish(f"algoverse:traces:{trace_id}:result", json.dumps(result))
        await self.redis_client.setex(f"algoverse:traces:{trace_id}", 3600, json.dumps(result))

    async def stop(self):
        self.running = False
        if self.redis_client:
            await self.redis_client.close()
        await self.adapter.shutdown()


async def main():
    import argparse

    parser = argparse.ArgumentParser(description="AlgoVerse Python Execution Worker")
    parser.add_argument("--redis-url", default="redis://localhost:6379/0")
    parser.add_argument("--python-version", default="3.11")
    parser.add_argument("--working-dir", default="/workspace")
    parser.add_argument("--max-time-ms", type=int, default=30000)
    parser.add_argument("--max-memory-mb", type=int, default=512)
    args = parser.parse_args()

    config = AdapterConfig(
        python_version=args.python_version,
        working_directory=args.working_dir,
        max_execution_time_ms=args.max_time_ms,
        max_memory_mb=args.max_memory_mb,
    )

    worker = PythonExecutionWorker(args.redis_url)
    worker.adapter.config = config

    try:
        await worker.start()
    except KeyboardInterrupt:
        await worker.stop()


if __name__ == "__main__":
    asyncio.run(main())
