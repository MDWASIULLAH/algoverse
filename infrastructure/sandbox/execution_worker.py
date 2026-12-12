#!/usr/bin/env python3
"""
Secure Execution Worker
Runs user code in isolated environments with multiple security layers.
"""
import asyncio
import json
import os
import signal
import subprocess
import tempfile
import time
import uuid
import resource
import psutil
from pathlib import Path
from typing import Dict, Any, Optional
from dataclasses import dataclass
from enum import Enum

class IsolationLevel(Enum):
    NONE = "none"
    CONTAINER = "container"
    GVISOR = "gvisor"
    FIRECRACKER = "firecracker"

@dataclass
class ExecutionLimits:
    cpu_time_seconds: int = 30
    wall_time_seconds: int = 60
    memory_mb: int = 256
    disk_mb: int = 100
    max_processes: int = 50
    max_file_size_mb: int = 10
    network: bool = False

@dataclass
class ExecutionResult:
    stdout: str
    stderr: str
    exit_code: int
    execution_time_ms: int
    memory_used_mb: int
    timed_out: bool
    oom_killed: bool
    error: Optional[str] = None

class SecureExecutionWorker:
    def __init__(self, isolation: IsolationLevel = IsolationLevel.CONTAINER):
        self.isolation = isolation
        self.active_executions: Dict[str, asyncio.subprocess.Process] = {}
        self.temp_dirs: Dict[str, Path] = {}

    async def execute(
        self,
        source_code: str,
        language: str,
        input_data: Optional[Dict[str, Any]] = None,
        limits: Optional[ExecutionLimits] = None,
    ) -> ExecutionResult:
        """Execute code with security hardening."""
        limits = limits or ExecutionLimits()
        execution_id = str(uuid.uuid4())
        
        # Create isolated temporary directory
        with tempfile.TemporaryDirectory(prefix=f"exec_{execution_id}_") as tmpdir:
            tmp_path = Path(tmpdir)
            self.temp_dirs[execution_id] = tmp_path
            
            # Write source code
            source_file = self._write_source(tmp_path, source_code, language)
            
            # Write input data
            input_file = tmp_path / "input.json"
            if input_data:
                input_file.write_text(json.dumps(input_data))
            
            # Prepare execution command
            cmd = self._get_execution_command(language, source_file, tmp_path)
            
            # Execute with limits
            result = await self._run_with_limits(
                cmd,
                tmp_path,
                input_file if input_data else None,
                limits,
                execution_id,
            )
            
            return result

    def _write_source(self, tmp_path: Path, source_code: str, language: str) -> Path:
        """Write source code to file."""
        extensions = {
            "python": "py",
            "javascript": "js",
            "typescript": "ts",
            "cpp": "cpp",
            "c": "c",
            "java": "java",
            "go": "go",
            "rust": "rs",
            "csharp": "cs",
        }
        ext = extensions.get(language.lower(), "txt")
        source_file = tmp_path / f"main.{ext}"
        source_file.write_text(source_code)
        return source_file

    def _get_execution_command(self, language: str, source_file: Path, work_dir: Path) -> list:
        """Get execution command for language."""
        commands = {
            "python": ["python3", str(source_file)],
            "javascript": ["node", str(source_file)],
            "typescript": ["npx", "ts-node", str(source_file)],
            "cpp": ["g++", "-std=c++17", "-O2", "-pipe", "-static", "-s", str(source_file), "-o", str(work_dir / "main"), "&&", str(work_dir / "main")],
            "c": ["gcc", "-std=c11", "-O2", "-pipe", "-static", "-s", str(source_file), "-o", str(work_dir / "main"), "&&", str(work_dir / "main")],
            "java": ["sh", "-c", f"cd {work_dir} && javac {source_file.name} && java Main"],
            "go": ["go", "run", str(source_file)],
            "rust": ["sh", "-c", f"cd {work_dir} && rustc {source_file.name} -o main && ./main"],
            "csharp": ["sh", "-c", f"cd {work_dir} && dotnet run --project {source_file.name}"],
        }
        return commands.get(language.lower(), ["cat", str(source_file)])

    async def _run_with_limits(
        self,
        cmd: list,
        work_dir: Path,
        input_file: Optional[Path],
        limits: ExecutionLimits,
        execution_id: str,
    ) -> ExecutionResult:
        """Run command with resource limits."""
        start_time = time.time()
        
        # Prepare environment
        env = os.environ.copy()
        env.update({
            "HOME": str(work_dir),
            "TMPDIR": str(work_dir),
            "PATH": "/usr/bin:/bin",
        })
        
        # Setup stdin
        stdin_pipe = None
        if input_file and input_file.exists():
            stdin_pipe = asyncio.subprocess.PIPE
        
        try:
            if self.isolation == IsolationLevel.GVISOR:
                return await self._run_gvisor(cmd, work_dir, env, stdin_pipe, input_file, limits, start_time)
            elif self.isolation == IsolationLevel.FIRECRACKER:
                return await self._run_firecracker(cmd, work_dir, env, stdin_pipe, input_file, limits, start_time)
            else:
                return await self._run_container(cmd, work_dir, env, stdin_pipe, input_file, limits, start_time)
                
        except asyncio.TimeoutError:
            return ExecutionResult(
                stdout="",
                stderr="",
                exit_code=-1,
                execution_time_ms=int((time.time() - start_time) * 1000),
                memory_used_mb=0,
                timed_out=True,
                oom_killed=False,
                error="Execution timed out",
            )
        except MemoryError:
            return ExecutionResult(
                stdout="",
                stderr="",
                exit_code=-1,
                execution_time_ms=int((time.time() - start_time) * 1000),
                memory_used_mb=0,
                timed_out=False,
                oom_killed=True,
                error="Out of memory",
            )
        except Exception as e:
            return ExecutionResult(
                stdout="",
                stderr="",
                exit_code=-1,
                execution_time_ms=int((time.time() - start_time) * 1000),
                memory_used_mb=0,
                timed_out=False,
                oom_killed=False,
                error=str(e),
            )

    async def _run_container(
        self,
        cmd: list,
        work_dir: Path,
        env: Dict[str, str],
        stdin_pipe: Optional[int],
        input_file: Optional[Path],
        limits: ExecutionLimits,
        start_time: float,
    ) -> ExecutionResult:
        """Run in Docker container with security hardening."""
        # Build docker command
        docker_cmd = [
            "docker", "run",
            "--rm",
            "--init",
            "--user", "1000:1000",
            "--read-only",
            "--tmpfs", "/tmp:rw,noexec,nosuid,size=100m",
            "--tmpfs", "/workspace:rw,noexec,nosuid,size=100m",
            "--workdir", "/workspace",
            "--memory", f"{limits.memory_mb}m",
            "--memory-swap", f"{limits.memory_mb}m",
            "--cpus", "1.0",
            "--pids-limit", str(limits.max_processes),
            "--ulimit", f"cpu={limits.cpu_time_seconds}",
            "--ulimit", f"fsize={limits.max_file_size_mb * 1024 * 1024}",
            "--security-opt", "no-new-privileges:true",
            "--cap-drop", "ALL",
            "--cap-add", "CAP_DAC_OVERRIDE",
            "--cap-add", "CAP_SETUID",
            "--cap-add", "CAP_SETGID",
            "--network", "none" if not limits.network else "bridge",
            "-v", f"{work_dir}:/workspace:ro",
            "algoverse/executor:latest",
        ] + cmd

        proc = await asyncio.create_subprocess_exec(
            *docker_cmd,
            stdin=stdin_pipe,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            env=env,
        )
        
        self.active_executions[execution_id] = proc
        
        try:
            stdin_data = None
            if input_file and input_file.exists():
                stdin_data = input_file.read_bytes()
            
            stdout, stderr = await asyncio.wait_for(
                proc.communicate(stdin_data),
                timeout=limits.wall_time_seconds,
            )
            
            execution_time = int((time.time() - start_time) * 1000)
            
            # Get memory usage from cgroups
            memory_used = self._get_container_memory(proc.pid) if proc.pid else 0
            
            return ExecutionResult(
                stdout=stdout.decode("utf-8", errors="replace") if stdout else "",
                stderr=stderr.decode("utf-8", errors="replace") if stderr else "",
                exit_code=proc.returncode or 0,
                execution_time_ms=execution_time,
                memory_used_mb=memory_used,
                timed_out=False,
                oom_killed=proc.returncode == 137,  # SIGKILL from OOM
            )
            
        except asyncio.TimeoutError:
            proc.kill()
            await proc.wait()
            return ExecutionResult(
                stdout="",
                stderr="",
                exit_code=-1,
                execution_time_ms=int((time.time() - start_time) * 1000),
                memory_used_mb=0,
                timed_out=True,
                oom_killed=False,
                error="Execution timed out",
            )
        finally:
            self.active_executions.pop(execution_id, None)

    async def _run_gvisor(
        self,
        cmd: list,
        work_dir: Path,
        env: Dict[str, str],
        stdin_pipe: Optional[int],
        input_file: Optional[Path],
        limits: ExecutionLimits,
        start_time: float,
    ) -> ExecutionResult:
        """Run with gVisor (runsc)."""
        runsc_cmd = [
            "runsc",
            "--runtime-arg=--network=none",
            "--runtime-arg=--cgroup=v1",
            "--runtime-arg=--cpu-quota=100000",
            "--runtime-arg=--memory-limit=" + str(limits.memory_mb * 1024 * 1024),
            "--",
        ] + cmd
        
        # Similar to container but with runsc
        proc = await asyncio.create_subprocess_exec(
            *runsc_cmd,
            stdin=stdin_pipe,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            env=env,
            cwd=str(work_dir),
        )
        
        # ... same handling as container
        return await self._wait_for_process(proc, start_time, limits)

    async def _run_firecracker(
        self,
        cmd: list,
        work_dir: Path,
        env: Dict[str, str],
        stdin_pipe: Optional[int],
        input_file: Optional[Path],
        limits: ExecutionLimits,
        start_time: float,
    ) -> ExecutionResult:
        """Run in Firecracker microVM."""
        # This would use the Firecracker API to start a VM
        # For now, fall back to container
        return await self._run_container(cmd, work_dir, env, stdin_pipe, input_file, limits, start_time)

    async def _wait_for_process(
        self,
        proc: asyncio.subprocess.Process,
        start_time: float,
        limits: ExecutionLimits,
    ) -> ExecutionResult:
        """Wait for process with timeout."""
        try:
            stdout, stderr = await asyncio.wait_for(
                proc.communicate(),
                timeout=limits.wall_time_seconds,
            )
            execution_time = int((time.time() - start_time) * 1000)
            memory_used = self._get_process_memory(proc.pid) if proc.pid else 0
            
            return ExecutionResult(
                stdout=stdout.decode("utf-8", errors="replace") if stdout else "",
                stderr=stderr.decode("utf-8", errors="replace") if stderr else "",
                exit_code=proc.returncode or 0,
                execution_time_ms=execution_time,
                memory_used_mb=memory_used,
                timed_out=False,
                oom_killed=proc.returncode == 137,
            )
        except asyncio.TimeoutError:
            proc.kill()
            await proc.wait()
            return ExecutionResult(
                stdout="",
                stderr="",
                exit_code=-1,
                execution_time_ms=int((time.time() - start_time) * 1000),
                memory_used_mb=0,
                timed_out=True,
                oom_killed=False,
                error="Execution timed out",
            )

    def _get_container_memory(self, pid: int) -> int:
        """Get container memory usage in MB."""
        try:
            # Read from cgroup
            with open(f"/sys/fs/cgroup/memory/docker/{pid}/memory.max_usage_in_bytes") as f:
                return int(f.read().strip()) // (1024 * 1024)
        except:
            pass
        return 0

    def _get_process_memory(self, pid: int) -> int:
        """Get process memory usage in MB."""
        try:
            proc = psutil.Process(pid)
            return proc.memory_info().rss // (1024 * 1024)
        except:
            return 0

    def cancel_execution(self, execution_id: str) -> bool:
        """Cancel a running execution."""
        proc = self.active_executions.get(execution_id)
        if proc:
            proc.terminate()
            return True
        return False

    def cleanup(self):
        """Cleanup all resources."""
        for proc in self.active_executions.values():
            try:
                proc.kill()
            except:
                pass
        self.active_executions.clear()
        for tmpdir in self.temp_dirs.values():
            try:
                import shutil
                shutil.rmtree(tmpdir, ignore_errors=True)
            except:
                pass
        self.temp_dirs.clear()


async def main():
    """Main entry point for worker."""
    worker = SecureExecutionWorker(isolation=IsolationLevel.CONTAINER)
    
    # Example usage
    result = await worker.execute(
        source_code="print('Hello, World!')",
        language="python",
        limits=ExecutionLimits(cpu_time_seconds=10, memory_mb=128),
    )
    
    print(json.dumps({
        "stdout": result.stdout,
        "stderr": result.stderr,
        "exit_code": result.exit_code,
        "execution_time_ms": result.execution_time_ms,
        "memory_used_mb": result.memory_used_mb,
        "timed_out": result.timed_out,
        "oom_killed": result.oom_killed,
        "error": result.error,
    }, indent=2))


if __name__ == "__main__":
    asyncio.run(main())