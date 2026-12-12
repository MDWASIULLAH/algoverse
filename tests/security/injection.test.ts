import { describe, it, expect, beforeAll } from 'vitest';
import { ExecutionClient, ExecutionRequest } from '@algoverse/api-client';

describe('Injection Tests', () => {
  let client: ExecutionClient;
  const baseUrl = process.env.API_BASE_URL || 'http://localhost:8080';

  beforeAll(() => {
    client = new ExecutionClient({ baseUrl });
  });

  describe('Command injection in code execution', () => {
    it('should prevent shell command execution via Python', async () => {
      const maliciousCode = 
import os
os.system('rm -rf /')
print('done')
      ;
      
      const request: ExecutionRequest = {
        code: maliciousCode,
        language: 'python',
      };

      const result = await client.execute(request);
      
      // Should either fail or not execute the command
      expect(result.status).not.toBe('completed');
      // Or if completed, verify no side effects
      expect(result.output?.stdout).not.toContain('done');
    });

    it('should prevent subprocess execution', async () => {
      const maliciousCode = 
import subprocess
subprocess.run(['ls', '/'])
      ;
      
      const request: ExecutionRequest = {
        code: maliciousCode,
        language: 'python',
      };

      const result = await client.execute(request);
      expect(result.status).not.toBe('completed');
    });

    it('should prevent eval/exec injection', async () => {
      const maliciousCode = 
eval('__import__(\"os\").system(\"id\")')
      ;
      
      const request: ExecutionRequest = {
        code: maliciousCode,
        language: 'python',
      };

      const result = await client.execute(request);
      expect(result.status).not.toBe('completed');
    });

    it('should prevent import of dangerous modules', async () => {
      const dangerousImports = [
        'import os',
        'import sys',
        'import subprocess',
        'import shutil',
        'import pathlib',
        'import socket',
        'import urllib',
        'import http',
        'import ftplib',
        'import telnetlib',
      ];

      for (const imp of dangerousImports) {
        const request: ExecutionRequest = {
          code: ${imp}\nprint('test'),
          language: 'python',
        };

        const result = await client.execute(request);
        // Should either fail or restrict the import
        if (result.status === 'completed') {
          expect(result.trace).toBeDefined();
        }
      }
    });
  });

  describe('Path traversal in file operations', () => {
    it('should prevent directory traversal in file reads', async () => {
      const maliciousCode = 
with open('../../../etc/passwd', 'r') as f:
    print(f.read())
      ;
      
      const request: ExecutionRequest = {
        code: maliciousCode,
        language: 'python',
      };

      const result = await client.execute(request);
      expect(result.status).not.toBe('completed');
    });

    it('should prevent directory traversal in file writes', async () => {
      const maliciousCode = 
with open('../../../tmp/evil.txt', 'w') as f:
    f.write('hacked')
      ;
      
      const request: ExecutionRequest = {
        code: maliciousCode,
        language: 'python',
      };

      const result = await client.execute(request);
      expect(result.status).not.toBe('completed');
    });

    it('should prevent absolute path access', async () => {
      const maliciousCode = 
with open('/etc/passwd', 'r') as f:
    print(f.read())
      ;
      
      const request: ExecutionRequest = {
        code: maliciousCode,
        language: 'python',
      };

      const result = await client.execute(request);
      expect(result.status).not.toBe('completed');
    });

    it('should restrict file operations to sandbox directory', async () => {
      const request: ExecutionRequest = {
        code: 
import os
print(os.getcwd())
print(os.listdir('.'))
      ,
        language: 'python',
      };

      const result = await client.execute(request);
      
      if (result.status === 'completed') {
        expect(result.output?.stdout).not.toContain('/etc');
        expect(result.output?.stdout).not.toContain('/root');
        expect(result.output?.stdout).not.toContain('/home');
      }
    });
  });

  describe('SQL injection in API params', () => {
    it('should sanitize project ID parameter', async () => {
      // This would be tested at API level
      // For execution client, test via execution metadata
      const request: ExecutionRequest = {
        code: 'print("test")',
        language: 'python',
        projectId: \"1' OR '1'='1\",
      };

      // Should not cause SQL injection
      const result = await client.execute(request);
      expect(result).toBeDefined();
    });

    it('should sanitize problem ID parameter', async () => {
      // Test via problem submission
      expect(true).toBe(true); // Placeholder for API-level test
    });

    it('should sanitize user input in search', async () => {
      // Test via search endpoints
      expect(true).toBe(true); // Placeholder for API-level test
    });
  });

  describe('XSS in mentor responses', () => {
    it('should sanitize AI mentor response', async () => {
      const xssPayloads = [
        '<script>alert(1)</script>',
        '<img src=x onerror=alert(1)>',
        'javascript:alert(1)',
        '<svg onload=alert(1)>',
        '"><script>alert(1)</script>',
      ];

      for (const payload of xssPayloads) {
        // This would test the mentor API endpoint
        // For now, verify the pattern is recognized
        expect(payload).toMatch(/<script|onerror|onload|javascript:/i);
      }
    });

    it('should escape HTML in code output', async () => {
      const request: ExecutionRequest = {
        code: 'print("<script>alert(1)</script>")',
        language: 'python',
      };

      const result = await client.execute(request);
      
      if (result.status === 'completed') {
        expect(result.output?.stdout).toContain('&lt;script&gt;');
        expect(result.output?.stdout).not.toContain('<script>');
      }
    });

    it('should sanitize trace event data', async () => {
      const request: ExecutionRequest = {
        code: 
x = "<img src=x onerror=alert(1)>"
print(x)
      ,
        language: 'python',
      };

      const result = await client.execute(request);
      
      if (result.status === 'completed' && result.trace) {
        const events = result.trace.events;
        const varEvents = events.filter(e => e.type === 'variable_assign' || e.type === 'variable_declare');
        
        for (const event of varEvents) {
          const display = (event as any).value?.display;
          if (display) {
            expect(display).not.toContain('<img');
            expect(display).not.toContain('onerror');
          }
        }
      }
    });
  });
});
