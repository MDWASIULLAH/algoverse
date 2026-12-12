export interface ExecutionEnvironmentConfig {
  isolation: IsolationConfig;
  resources: ResourceLimits;
  filesystem: FilesystemConfig;
  network: NetworkConfig;
  environment: EnvironmentConfig;
  security: SecurityConfig;
}

export interface IsolationConfig {
  type: '\''none'\'' | '\''process'\'' | '\''container'\'' | '\''vm'\'' | '\''wasm'\'';
  containerImage?: string;
  containerRuntime?: '\''docker'\'' | '\''podman'\'' | '\''containerd'\'';
  vmImage?: string;
  wasmRuntime?: '\''wasmtime'\'' | '\''wasmer'\'' | '\''v8'\'';
  namespaceIsolation: boolean;
  userNamespace: boolean;
  networkNamespace: boolean;
  pidNamespace: boolean;
  ipcNamespace: boolean;
  utsNamespace: boolean;
  cgroupVersion: '\''v1'\'' | '\''v2'\'';
  seccompProfile?: string;
  apparmorProfile?: string;
  selinuxContext?: string;
  capabilities: string[];
  droppedCapabilities: string[];
}

export interface ResourceLimits {
  cpu: CpuLimits;
  memory: MemoryLimits;
  time: TimeLimits;
  output: OutputLimits;
  files: FileLimits;
  processes: ProcessLimits;
  network: NetworkLimits;
}

export interface CpuLimits {
  maxCores?: number;
  cpuQuotaUs?: number;
  cpuPeriodUs?: number;
  cpuShares?: number;
  cpusetCpus?: string;
  cpusetMems?: string;
  realtimeRuntimeUs?: number;
  realtimePeriodUs?: number;
}

export interface MemoryLimits {
  maxBytes?: number;
  maxSwapBytes?: number;
  swappiness?: number;
  oomScoreAdj?: number;
  memoryReservationBytes?: number;
  kernelMemoryBytes?: number;
  tcpMemoryBytes?: number;
}

export interface TimeLimits {
  maxWallTimeMs: number;
  maxCpuTimeMs?: number;
  maxRealTimeMs?: number;
  idleTimeoutMs?: number;
  startupTimeoutMs?: number;
  shutdownTimeoutMs?: number;
}

export interface OutputLimits {
  maxStdoutBytes: number;
  maxStderrBytes: number;
  maxCombinedBytes: number;
  truncateOnLimit: boolean;
}

export interface FileLimits {
  maxOpenFiles: number;
  maxFileSizeBytes: number;
  maxTotalSizeBytes: number;
  maxFiles: number;
  allowedExtensions?: string[];
  deniedExtensions?: string[];
}

export interface ProcessLimits {
  maxProcesses: number;
  maxThreads?: number;
  maxChildren?: number;
  allowedExecutables?: string[];
  deniedExecutables?: string[];
}

export interface NetworkLimits {
  maxConnections: number;
  maxBandwidthBytesPerSec?: number;
  allowedPorts?: number[];
  deniedPorts?: number[];
  allowedProtocols?: ('\''tcp'\'' | '\''udp'\'' | '\''unix'\'')[];
}

export interface FilesystemConfig {
  rootPath: string;
  workingDirectory: string;
  mounts: MountConfig[];
  tempDirectory: string;
  readOnlyPaths: string[];
  readWritePaths: string[];
  hiddenPaths: string[];
  symlinkPolicy: '\''allow'\'' | '\''deny'\'' | '\''readonly'\'';
  chrootEnabled: boolean;
  chrootPath?: string;
}

export interface MountConfig {
  source: string;
  target: string;
  type: '\''bind'\'' | '\''tmpfs'\'' | '\''volume'\'' | '\''proc'\'' | '\''sysfs'\'' | '\''devpts'\'';
  readOnly: boolean;
  options: string[];
  propagation: '\''private'\'' | '\''shared'\'' | '\''slave'\'' | '\''unbindable'\'';
}

export interface NetworkConfig {
  enabled: boolean;
  mode: '\''none'\'' | '\''host'\'' | '\''bridge'\'' | '\''overlay'\'' | '\''macvlan'\'' | '\''ipvlan'\'';
  bridgeName?: string;
  ipAddress?: string;
  gateway?: string;
  dnsServers?: string[];
  dnsSearchDomains?: string[];
  hostname?: string;
  macAddress?: string;
  portMappings: PortMapping[];
  firewallRules: FirewallRule[];
  bandwidthLimit?: BandwidthLimit;
}

export interface PortMapping {
  hostPort: number;
  containerPort: number;
  protocol: '\''tcp'\'' | '\''udp'\'';
  hostIp?: string;
}

export interface FirewallRule {
  action: '\''allow'\'' | '\''deny'\'';
  direction: '\''in'\'' | '\''out'\'';
  protocol: '\''tcp'\'' | '\''udp'\'' | '\''icmp'\'' | '\''any'\'';
  sourceIp?: string;
  destinationIp?: string;
  sourcePort?: number | [number, number];
  destinationPort?: number | [number, number];
  priority: number;
}

export interface BandwidthLimit {
  ingressBytesPerSec?: number;
  egressBytesPerSec?: number;
  burstBytes?: number;
}

export interface EnvironmentConfig {
  variables: Record<string, string>;
  inheritHostEnv: boolean;
  inheritPaths: string[];
  path?: string;
  home?: string;
  user?: string;
  shell?: string;
  term?: string;
  lang?: string;
  lcAll?: string;
  tz?: string;
  custom: Record<string, string>;
}

export interface SecurityConfig {
  runAsUser?: number;
  runAsGroup?: number;
  runAsNonRoot: boolean;
  readOnlyRootFilesystem: boolean;
  allowPrivilegeEscalation: boolean;
  privileged: boolean;
  seccompProfile?: string;
  apparmorProfile?: string;
  selinuxContext?: string;
  capabilities: CapabilityConfig;
  sysctls: Record<string, string>;
  noNewPrivileges: boolean;
}

export interface CapabilityConfig {
  add: string[];
  drop: string[];
}

export interface ExecutionContext {
  environmentId: string;
  config: ExecutionEnvironmentConfig;
  state: ExecutionState;
  resources: ResourceUsage;
  metadata: Record<string, unknown>;
}

export type ExecutionState =
  | '\''creating'\''
  | '\''starting'\''
  | '\''running'\''
  | '\''paused'\''
  | '\''stopping'\''
  | '\''stopped'\''
  | '\''failed'\''
  | '\''timeout'\''
  | '\''oom'\'';

export interface ResourceUsage {
  cpuUsagePercent: number;
  memoryUsageBytes: number;
  memoryPeakBytes: number;
  swapUsageBytes: number;
  diskReadBytes: number;
  diskWriteBytes: number;
  networkRxBytes: number;
  networkTxBytes: number;
  openFiles: number;
  processes: number;
  threads: number;
  uptimeMs: number;
}

export interface ExecutionEnvironment {
  readonly id: string;
  readonly config: ExecutionEnvironmentConfig;

  create(): Promise<void>;
  start(): Promise<void>;
  stop(graceful?: boolean, timeoutMs?: number): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  execute(command: string[], options?: ExecuteOptions): Promise<ExecutionResult>;
  getContext(): ExecutionContext;
  getResourceUsage(): Promise<ResourceUsage>;
  setResourceLimits(limits: Partial<ResourceLimits>): Promise<void>;
  addMount(mount: MountConfig): Promise<void>;
  removeMount(target: string): Promise<void>;
  setEnvironmentVariable(key: string, value: string): Promise<void>;
  removeEnvironmentVariable(key: string): Promise<void>;
  snapshot(): Promise<EnvironmentSnapshot>;
  restore(snapshot: EnvironmentSnapshot): Promise<void>;
  destroy(): Promise<void>;
}

export interface ExecuteOptions {
  workingDirectory?: string;
  environmentVariables?: Record<string, string>;
  stdin?: string | ReadableStream;
  stdout?: WritableStream;
  stderr?: WritableStream;
  timeoutMs?: number;
  resourceLimits?: Partial<ResourceLimits>;
  user?: string;
  group?: string;
  cwd?: string;
}

export interface ExecutionResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
  timedOut: boolean;
  oomKilled: boolean;
  signal?: number;
  resourceUsage: ResourceUsage;
}

export interface EnvironmentSnapshot {
  id: string;
  environmentId: string;
  timestamp: string;
  filesystemState: FilesystemState;
  memoryState: MemoryState;
  processState: ProcessState;
  networkState: NetworkState;
  metadata: Record<string, unknown>;
}

export interface FilesystemState {
  changedFiles: ChangedFile[];
  newFiles: string[];
  deletedFiles: string[];
  totalSizeBytes: number;
}

export interface ChangedFile {
  path: string;
  size: number;
  modifiedAt: string;
  hash?: string;
}

export interface MemoryState {
  heapSnapshot?: ArrayBuffer;
  memoryMaps: MemoryMap[];
  totalBytes: number;
}

export interface MemoryMap {
  start: number;
  end: number;
  permissions: string;
  offset: number;
  device: string;
  inode: number;
  pathname: string;
}

export interface ProcessState {
  processes: ProcessInfo[];
}

export interface ProcessInfo {
  pid: number;
  ppid: number;
  name: string;
  cmdline: string[];
  state: string;
  cpuPercent: number;
  memoryBytes: number;
  threads: number;
  openFiles: number;
  connections: number;
}

export interface NetworkState {
  connections: NetworkConnection[];
  interfaces: NetworkInterface[];
}

export interface NetworkConnection {
  protocol: string;
  localAddress: string;
  localPort: number;
  remoteAddress: string;
  remotePort: number;
  state: string;
  pid?: number;
}

export interface NetworkInterface {
  name: string;
  index: number;
  mtu: number;
  addresses: NetworkAddress[];
  stats: NetworkInterfaceStats;
}

export interface NetworkAddress {
  family: string;
  address: string;
  netmask?: string;
  broadcast?: string;
}

export interface NetworkInterfaceStats {
  rxBytes: number;
  txBytes: number;
  rxPackets: number;
  txPackets: number;
  rxErrors: number;
  txErrors: number;
  rxDropped: number;
  txDropped: number;
}

export class ExecutionEnvironmentBuilder {
  private config: Partial<ExecutionEnvironmentConfig> = {
    isolation: {
      type: '\''container'\'',
      namespaceIsolation: true,
      userNamespace: true,
      networkNamespace: true,
      pidNamespace: true,
      ipcNamespace: true,
      utsNamespace: true,
      cgroupVersion: '\''v2'\'',
      capabilities: [],
      droppedCapabilities: ['\''ALL'\''],
    },
    resources: {
      cpu: { maxCores: 1 },
      memory: { maxBytes: 512 * 1024 * 1024 },
      time: { maxWallTimeMs: 30000 },
      output: { maxStdoutBytes: 10 * 1024 * 1024, maxStderrBytes: 10 * 1024 * 1024, maxCombinedBytes: 20 * 1024 * 1024, truncateOnLimit: true },
      files: { maxOpenFiles: 100, maxFileSizeBytes: 100 * 1024 * 1024, maxTotalSizeBytes: 1024 * 1024 * 1024, maxFiles: 1000 },
      processes: { maxProcesses: 50 },
      network: { maxConnections: 10 },
    },
    filesystem: {
      rootPath: '/tmp/algoverse',
      workingDirectory: '/workspace',
      mounts: [],
      tempDirectory: '/tmp',
      readOnlyPaths: ['/etc', '/usr', '/lib', '/lib64', '/bin', '/sbin'],
      readWritePaths: ['/workspace', '/tmp'],
      hiddenPaths: ['/proc', '/sys', '/dev'],
      symlinkPolicy: '\''deny'\'',
      chrootEnabled: true,
      chrootPath: '/workspace',
    },
    network: {
      enabled: false,
      mode: '\''none'\'',
      portMappings: [],
      firewallRules: [],
    },
    environment: {
      variables: {},
      inheritHostEnv: false,
      inheritPaths: [],
      custom: {},
    },
    security: {
      runAsNonRoot: true,
      readOnlyRootFilesystem: true,
      allowPrivilegeEscalation: false,
      privileged: false,
      capabilities: { add: [], drop: ['\''ALL'\''] },
      sysctls: {},
      noNewPrivileges: true,
    },
  };

  withIsolation(isolation: Partial<IsolationConfig>): this {
    this.config.isolation = { ...this.config.isolation!, ...isolation };
    return this;
  }

  withResources(resources: Partial<ResourceLimits>): this {
    this.config.resources = { ...this.config.resources!, ...resources };
    return this;
  }

  withFilesystem(filesystem: Partial<FilesystemConfig>): this {
    this.config.filesystem = { ...this.config.filesystem!, ...filesystem };
    return this;
  }

  withNetwork(network: Partial<NetworkConfig>): this {
    this.config.network = { ...this.config.network!, ...network };
    return this;
  }

  withEnvironment(environment: Partial<EnvironmentConfig>): this {
    this.config.environment = { ...this.config.environment!, ...environment };
    return this;
  }

  withSecurity(security: Partial<SecurityConfig>): this {
    this.config.security = { ...this.config.security!, ...security };
    return this;
  }

  build(): ExecutionEnvironmentConfig {
    return this.config as ExecutionEnvironmentConfig;
  }
}

export function createDefaultEnvironment(languageId: string): ExecutionEnvironmentConfig {
  const builder = new ExecutionEnvironmentBuilder();

  switch (languageId) {
    case '\'python'\'':
      return builder
        .withIsolation({ type: '\''container'\'', containerImage: '\''algoverse/python:3.11'\'' })
        .withResources({
          cpu: { maxCores: 2 },
          memory: { maxBytes: 1024 * 1024 * 1024 },
          time: { maxWallTimeMs: 60000 },
        })
        .withFilesystem({
          readWritePaths: ['/workspace', '/tmp', '/home'],
          mounts: [{ source: '/tmp/algoverse/python-packages', target: '/home/user/.local', type: '\''bind'\'', readOnly: false, options: [], propagation: '\''private'\'' }],
        })
        .withEnvironment({
          variables: { PYTHONPATH: '/workspace', PYTHONUNBUFFERED: '1', PIP_CACHE_DIR: '/tmp/pip-cache' },
        })
        .build();

    case '\'javascript'\'':
    case '\'typescript'\'':
      return builder
        .withIsolation({ type: '\''container'\'', containerImage: '\''algoverse/node:20'\'' })
        .withResources({
          cpu: { maxCores: 2 },
          memory: { maxBytes: 1024 * 1024 * 1024 },
          time: { maxWallTimeMs: 60000 },
        })
        .withFilesystem({
          readWritePaths: ['/workspace', '/tmp', '/home'],
          mounts: [{ source: '/tmp/algoverse/node-modules', target: '/home/user/.npm', type: '\''bind'\'', readOnly: false, options: [], propagation: '\''private'\'' }],
        })
        .withEnvironment({
          variables: { NODE_ENV: 'production', NPM_CACHE_DIR: '/tmp/npm-cache' },
        })
        .build();

    case '\'cpp'\'':
    case '\'c'\'':
      return builder
        .withIsolation({ type: '\''container'\'', containerImage: '\''algoverse/gcc:13'\'' })
        .withResources({
          cpu: { maxCores: 4 },
          memory: { maxBytes: 2 * 1024 * 1024 * 1024 },
          time: { maxWallTimeMs: 120000 },
        })
        .withFilesystem({
          readWritePaths: ['/workspace', '/tmp'],
        })
        .build();

    case '\'rust'\'':
      return builder
        .withIsolation({ type: '\''container'\'', containerImage: '\''algoverse/rust:1.79'\'' })
        .withResources({
          cpu: { maxCores: 4 },
          memory: { maxBytes: 2 * 1024 * 1024 * 1024 },
          time: { maxWallTimeMs: 120000 },
        })
        .withFilesystem({
          readWritePaths: ['/workspace', '/tmp', '/home'],
          mounts: [{ source: '/tmp/algoverse/cargo', target: '/home/user/.cargo', type: '\''bind'\'', readOnly: false, options: [], propagation: '\''private'\'' }],
        })
        .withEnvironment({
          variables: { CARGO_HOME: '/home/user/.cargo', RUSTUP_HOME: '/home/user/.rustup' },
        })
        .build();

    case '\'go'\'':
      return builder
        .withIsolation({ type: '\''container'\'', containerImage: '\''algoverse/go:1.22'\'' })
        .withResources({
          cpu: { maxCores: 2 },
          memory: { maxBytes: 1024 * 1024 * 1024 },
          time: { maxWallTimeMs: 60000 },
        })
        .withFilesystem({
          readWritePaths: ['/workspace', '/tmp', '/home'],
          mounts: [{ source: '/tmp/algoverse/go', target: '/home/user/go', type: '\''bind'\'', readOnly: false, options: [], propagation: '\''private'\'' }],
        })
        .withEnvironment({
          variables: { GOPATH: '/home/user/go', GOCACHE: '/tmp/go-cache' },
        })
        .build();

    case '\'java'\'':
      return builder
        .withIsolation({ type: '\''container'\'', containerImage: '\''algoverse/java:17'\'' })
        .withResources({
          cpu: { maxCores: 2 },
          memory: { maxBytes: 2 * 1024 * 1024 * 1024 },
          time: { maxWallTimeMs: 60000 },
        })
        .withFilesystem({
          readWritePaths: ['/workspace', '/tmp'],
        })
        .withEnvironment({
          variables: { JAVA_HOME: '/usr/lib/jvm/default-java', MAVEN_CONFIG: '/tmp/maven' },
        })
        .build();

    default:
      return builder.build();
  }
}

export function validateEnvironmentConfig(config: ExecutionEnvironmentConfig): string[] {
  const errors: string[] = [];

  if (config.resources.time.maxWallTimeMs <= 0) {
    errors.push('maxWallTimeMs must be positive');
  }

  if (config.resources.memory.maxBytes !== undefined && config.resources.memory.maxBytes <= 0) {
    errors.push('maxMemoryBytes must be positive');
  }

  if (config.resources.cpu.maxCores !== undefined && config.resources.cpu.maxCores <= 0) {
    errors.push('maxCores must be positive');
  }

  if (config.filesystem.workingDirectory && !config.filesystem.workingDirectory.startsWith('/')) {
    errors.push('workingDirectory must be an absolute path');
  }

  if (config.isolation.type === 'container' && !config.isolation.containerImage) {
    errors.push('containerImage is required for container isolation');
  }

  return errors;
}
