export type LanguageCapabilityFlag =
  | '\''canEdit'\''
  | '\''canHighlight'\''
  | '\''canParse'\''
  | '\''canStaticAnalysis'\''
  | '\''canCompile'\''
  | '\''canExecute'\''
  | '\''canTrace'\''
  | '\''canInspectVariables'\''
  | '\''canInspectObjects'\''
  | '\''canVisualizeStructures'\''
  | '\''canAIExplain'\'';

export interface LanguageCapability {
  flag: LanguageCapabilityFlag;
  name: string;
  description: string;
  requiresAdapter: boolean;
}

export const LANGUAGE_CAPABILITIES: readonly LanguageCapability[] = [
  {
    flag: '\''canEdit'\'',
    name: '\''Code Editing'\'',
    description: '\''Basic syntax highlighting and editing support'\'',
    requiresAdapter: false,
  },
  {
    flag: '\''canHighlight'\'',
    name: '\''Syntax Highlighting'\'',
    description: '\''Advanced syntax highlighting with semantic tokens'\'',
    requiresAdapter: false,
  },
  {
    flag: '\''canParse'\'',
    name: '\''Parsing'\'',
    description: '\''Parse source code into AST'\'',
    requiresAdapter: true,
  },
  {
    flag: '\''canStaticAnalysis'\'',
    name: '\''Static Analysis'\'',
    description: '\''Linting, type checking, and diagnostics'\'',
    requiresAdapter: true,
  },
  {
    flag: '\''canCompile'\'',
    name: '\''Compilation'\'',
    description: '\''Compile source to executable bytecode or binary'\'',
    requiresAdapter: true,
  },
  {
    flag: '\''canExecute'\'',
    name: '\''Execution'\'',
    description: '\''Run code and capture output'\'',
    requiresAdapter: true,
  },
  {
    flag: '\''canTrace'\'',
    name: '\''Execution Tracing'\'',
    description: '\''Generate detailed execution traces with step-by-step events'\'',
    requiresAdapter: true,
  },
  {
    flag: '\''canInspectVariables'\'',
    name: '\''Variable Inspection'\'',
    description: '\''Inspect variable values at runtime'\'',
    requiresAdapter: true,
  },
  {
    flag: '\''canInspectObjects'\'',
    name: '\''Object Inspection'\'',
    description: '\''Inspect complex objects, heap structures, and references'\'',
    requiresAdapter: true,
  },
  {
    flag: '\''canVisualizeStructures'\'',
    name: '\''Data Structure Visualization'\'',
    description: '\''Recognize and visualize common data structures (arrays, trees, graphs, etc.)'\'',
    requiresAdapter: true,
  },
  {
    flag: '\''canAIExplain'\'',
    name: '\''AI Explanation'\'',
    description: '\''Generate AI-powered explanations of code behavior'\'',
    requiresAdapter: true,
  },
] as const;

export type LanguageCapabilitySet = ReadonlySet<LanguageCapabilityFlag>;

export function createCapabilitySet(flags: LanguageCapabilityFlag[]): LanguageCapabilitySet {
  return new Set(flags);
}

export function hasCapability(capabilities: LanguageCapabilitySet, flag: LanguageCapabilityFlag): boolean {
  return capabilities.has(flag);
}

export function getMissingCapabilities(
  capabilities: LanguageCapabilitySet,
  required: LanguageCapabilityFlag[]
): LanguageCapabilityFlag[] {
  return required.filter((flag) => !capabilities.has(flag));
}

export interface LanguageMetadata {
  id: string;
  name: string;
  displayName: string;
  extensions: readonly string[];
  mimeTypes: readonly string[];
  versions: readonly string[];
  aliases: readonly string[];
  defaultVersion: string;
  capabilities: LanguageCapabilitySet;
  adapterId?: string;
  config?: Record<string, unknown>;
}

export const DEFAULT_LANGUAGE_CONFIGS: readonly LanguageMetadata[] = [
  {
    id: '\''python'\'',
    name: '\''python'\'',
    displayName: '\''Python'\'',
    extensions: ['\''.py'\'', '\'''.pyw'\'', '\'''.pyi'\''],
    mimeTypes: ['\''text/x-python'\'', '\''application/x-python'\''],
    versions: ['\'3.8'\'', '\''3.9'\'', '\''3.10'\'', '\''3.11'\'', '\''3.12'\'', '\''3.13'\''],
    aliases: ['\'py'\'', '\''python3'\''],
    defaultVersion: '\''3.11'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
      '\''canAIExplain'\'',
    ]),
    adapterId: '\''python'\'',
    config: {
      interpreter: '\''python3'\'',
      virtualEnv: true,
      traceModule: '\''sys.settrace'\'',
    },
  },
  {
    id: '\''javascript'\'',
    name: '\''javascript'\'',
    displayName: '\''JavaScript'\'',
    extensions: ['\''.js'\'', '\'''.jsx'\'', '\'''.mjs'\'', '\'''.cjs'\''],
    mimeTypes: ['\''text/javascript'\'', '\''application/javascript'\''],
    versions: ['\'ES2020'\'', '\''ES2021'\'', '\''ES2022'\'', '\''ES2023'\'', '\''ES2024'\''],
    aliases: ['\'js'\'', '\''node'\''],
    defaultVersion: '\''ES2023'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
      '\''canAIExplain'\'',
    ]),
    adapterId: '\''javascript'\'',
    config: {
      runtime: '\''node'\'',
      traceModule: '\''inspector'\'',
    },
  },
  {
    id: '\''typescript'\'',
    name: '\''typescript'\'',
    displayName: '\''TypeScript'\'',
    extensions: ['\''.ts'\'', '\'''.tsx'\'', '\'''.mts'\'', '\'''.cts'\''],
    mimeTypes: ['\''text/typescript'\'', '\''application/typescript'\''],
    versions: ['\'5.0'\'', '\''5.1'\'', '\''5.2'\'', '\''5.3'\'', '\''5.4'\'', '\''5.5'\''],
    aliases: ['\'ts'\''],
    defaultVersion: '\''5.4'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
      '\''canAIExplain'\'',
    ]),
    adapterId: '\''typescript'\'',
    config: {
      runtime: '\''node'\'',
      compiler: '\''tsc'\'',
      traceModule: '\''inspector'\'',
    },
  },
  {
    id: '\''c'\'',
    name: '\''c'\'',
    displayName: '\''C'\'',
    extensions: ['\''.c'\'', '\'''.h'\''],
    mimeTypes: ['\''text/x-c'\'', '\''text/x-c-header'\''],
    versions: ['\'C89'\'', '\''C99'\'', '\''C11'\'', '\''C17'\'', '\''C23'\''],
    aliases: ['\'cc'\''],
    defaultVersion: '\''C17'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''c'\'',
    config: {
      compiler: '\''gcc'\'',
      debugger: '\''gdb'\'',
      traceModule: '\''ptrace'\'',
    },
  },
  {
    id: '\''cpp'\'',
    name: '\''cpp'\'',
    displayName: '\''C++'\'',
    extensions: ['\''.cpp'\'', '\'''.cc'\'', '\'''.cxx'\'', '\'''.hpp'\'', '\'''.h'\'', '\'''.hxx'\''],
    mimeTypes: ['\''text/x-c++'\'', '\''text/x-c++hdr'\''],
    versions: ['\'C++98'\'', '\''C++03'\'', '\''C++11'\'', '\''C++14'\'', '\''C++17'\'', '\''C++20'\'', '\''C++23'\''],
    aliases: ['\'c++'\'', '\''cxx'\''],
    defaultVersion: '\''C++20'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''cpp'\'',
    config: {
      compiler: '\''g++'\'',
      debugger: '\''gdb'\'',
      traceModule: '\''ptrace'\'',
    },
  },
  {
    id: '\''java'\'',
    name: '\''java'\'',
    displayName: '\''Java'\'',
    extensions: ['\''.java'\''],
    mimeTypes: ['\''text/x-java'\''],
    versions: ['\'8'\'', '\''11'\'', '\''17'\'', '\''21'\'', '\''22'\''],
    aliases: ['\'javac'\''],
    defaultVersion: '\''17'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''java'\'',
    config: {
      compiler: '\''javac'\'',
      runtime: '\''java'\'',
      debugger: '\''jdb'\'',
      traceModule: '\''JDI'\'',
    },
  },
  {
    id: '\''dart'\'',
    name: '\''dart'\'',
    displayName: '\''Dart'\'',
    extensions: ['\''.dart'\''],
    mimeTypes: ['\''application/dart'\''],
    versions: ['\'2.19'\'', '\''3.0'\'', '\''3.1'\'', '\''3.2'\'', '\''3.3'\'', '\''3.4'\''],
    aliases: [],
    defaultVersion: '\''3.3'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''dart'\'',
    config: {
      compiler: '\''dart compile'\'',
      runtime: '\''dart'\'',
      traceModule: '\''dart:developer'\'',
    },
  },
  {
    id: '\''csharp'\'',
    name: '\''csharp'\'',
    displayName: '\''C#'\'',
    extensions: ['\''.cs'\''],
    mimeTypes: ['\''text/x-csharp'\''],
    versions: ['\'8.0'\'', '\''9.0'\'', '\''10.0'\'', '\''11.0'\'', '\''12.0'\''],
    aliases: ['\'cs'\'', '\''dotnet'\''],
    defaultVersion: '\''12.0'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''csharp'\'',
    config: {
      compiler: '\''dotnet build'\'',
      runtime: '\''dotnet run'\'',
      debugger: '\''vsdbg'\'',
      traceModule: '\''System.Diagnostics'\'',
    },
  },
  {
    id: '\''go'\'',
    name: '\''go'\'',
    displayName: '\''Go'\'',
    extensions: ['\''.go'\''],
    mimeTypes: ['\''text/x-go'\''],
    versions: ['\'1.19'\'', '\''1.20'\'', '\''1.21'\'', '\''1.22'\'', '\''1.23'\''],
    aliases: ['\'golang'\''],
    defaultVersion: '\''1.22'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''go'\'',
    config: {
      compiler: '\''go build'\'',
      runtime: '\''go run'\'',
      traceModule: '\''runtime/trace'\'',
    },
  },
  {
    id: '\''rust'\'',
    name: '\''rust'\'',
    displayName: '\''Rust'\'',
    extensions: ['\''.rs'\''],
    mimeTypes: ['\''text/x-rust'\''],
    versions: ['\'1.70'\'', '\''1.71'\'', '\''1.72'\'', '\''1.73'\'', '\''1.74'\'', '\''1.75'\'', '\''1.76'\'', '\''1.77'\'', '\''1.78'\'', '\''1.79'\'', '\''1.80'\''],
    aliases: ['\'rs'\''],
    defaultVersion: '\''1.79'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''rust'\'',
    config: {
      compiler: '\''rustc'\'',
      runtime: '\''cargo run'\'',
      debugger: '\''lldb'\'',
      traceModule: '\''std::panic'\'',
    },
  },
  {
    id: '\''kotlin'\'',
    name: '\''kotlin'\'',
    displayName: '\''Kotlin'\'',
    extensions: ['\''.kt'\'', '\'''.kts'\''],
    mimeTypes: ['\''text/x-kotlin'\''],
    versions: ['\'1.8'\'', '\''1.9'\'', '\''1.9.20'\'', '\''2.0'\'', '\''2.0.20'\''],
    aliases: ['\'kt'\''],
    defaultVersion: '\''2.0'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''kotlin'\'',
    config: {
      compiler: '\''kotlinc'\'',
      runtime: '\''kotlin'\'',
      traceModule: '\''kotlin.reflect'\'',
    },
  },
  {
    id: '\''swift'\'',
    name: '\''swift'\'',
    displayName: '\''Swift'\'',
    extensions: ['\''.swift'\''],
    mimeTypes: ['\''text/x-swift'\''],
    versions: ['\'5.7'\'', '\''5.8'\'', '\''5.9'\'', '\''5.10'\'', '\''6.0'\''],
    aliases: [],
    defaultVersion: '\''5.10'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''swift'\'',
    config: {
      compiler: '\''swiftc'\'',
      runtime: '\''swift run'\'',
      debugger: '\''lldb'\'',
      traceModule: '\''swift-oslog'\'',
    },
  },
  {
    id: '\''ruby'\'',
    name: '\''ruby'\'',
    displayName: '\''Ruby'\'',
    extensions: ['\''.rb'\'', '\'''.rbw'\''],
    mimeTypes: ['\''text/x-ruby'\''],
    versions: ['\'3.0'\'', '\''3.1'\'', '\''3.2'\'', '\''3.3'\'', '\''3.4'\''],
    aliases: ['\'rb'\''],
    defaultVersion: '\''3.3'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''ruby'\'',
    config: {
      interpreter: '\''ruby'\'',
      traceModule: '\''TracePoint'\'',
    },
  },
  {
    id: '\''php'\'',
    name: '\''php'\'',
    displayName: '\''PHP'\'',
    extensions: ['\''.php'\'', '\'''.phtml'\'', '\'''.php8'\''],
    mimeTypes: ['\''text/x-php'\'', '\''application/x-httpd-php'\''],
    versions: ['\'7.4'\'', '\''8.0'\'', '\''8.1'\'', '\''8.2'\'', '\''8.3'\'', '\''8.4'\''],
    aliases: [],
    defaultVersion: '\''8.3'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''php'\'',
    config: {
      interpreter: '\''php'\'',
      traceModule: '\''xdebug'\'',
    },
  },
  {
    id: '\''r'\'',
    name: '\''r'\'',
    displayName: '\''R'\'',
    extensions: ['\''.r'\'', '\'''.R'\''],
    mimeTypes: ['\''text/x-r'\''],
    versions: ['\'4.0'\'', '\''4.1'\'', '\''4.2'\'', '\''4.3'\'', '\''4.4'\''],
    aliases: ['\'r-lang'\''],
    defaultVersion: '\''4.3'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''r'\'',
    config: {
      interpreter: '\''Rscript'\'',
      traceModule: '\''trace'\'',
    },
  },
  {
    id: '\''lua'\'',
    name: '\''lua'\'',
    displayName: '\''Lua'\'',
    extensions: ['\''.lua'\''],
    mimeTypes: ['\''text/x-lua'\''],
    versions: ['\'5.1'\'', '\''5.2'\'', '\''5.3'\'', '\''5.4'\'', '\''5.4.6'\''],
    aliases: [],
    defaultVersion: '\''5.4'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''lua'\'',
    config: {
      interpreter: '\''lua'\'',
      traceModule: '\''debug.sethook'\'',
    },
  },
  {
    id: '\''perl'\'',
    name: '\''perl'\'',
    displayName: '\''Perl'\'',
    extensions: ['\''.pl'\'', '\'''.pm'\'', '\'''.perl'\''],
    mimeTypes: ['\''text/x-perl'\'', '\''application/x-perl'\''],
    versions: ['\'5.30'\'', '\''5.32'\'', '\''5.34'\'', '\''5.36'\'', '\''5.38'\''],
    aliases: ['\'pl'\''],
    defaultVersion: '\''5.38'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
    ]),
    adapterId: '\''perl'\'',
    config: {
      interpreter: '\''perl'\'',
      traceModule: '\''Devel::Trace'\'',
    },
  },
  {
    id: '\''scala'\'',
    name: '\''scala'\'',
    displayName: '\''Scala'\'',
    extensions: ['\''.scala'\'', '\'''.sc'\''],
    mimeTypes: ['\''text/x-scala'\''],
    versions: ['\'2.13'\'', '\''3.0'\'', '\''3.1'\'', '\''3.2'\'', '\''3.3'\'', '\''3.4'\'', '\''3.5'\''],
    aliases: [],
    defaultVersion: '\''3.4'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''scala'\'',
    config: {
      compiler: '\''scalac'\'',
      runtime: '\''scala'\'',
      traceModule: '\''scala.reflect'\'',
    },
  },
  {
    id: '\''haskell'\'',
    name: '\''haskell'\'',
    displayName: '\''Haskell'\'',
    extensions: ['\''.hs'\'', '\'''.lhs'\''],
    mimeTypes: ['\''text/x-haskell'\''],
    versions: ['\'9.0'\'', '\''9.2'\'', '\''9.4'\'', '\''9.6'\'', '\''9.8'\''],
    aliases: ['\'hs'\''],
    defaultVersion: '\''9.6'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
    ]),
    adapterId: '\''haskell'\'',
    config: {
      compiler: '\''ghc'\'',
      runtime: '\''runhaskell'\'',
      traceModule: '\''Debug.Trace'\'',
    },
  },
  {
    id: '\''julia'\'',
    name: '\''julia'\'',
    displayName: '\''Julia'\'',
    extensions: ['\''.jl'\''],
    mimeTypes: ['\''text/x-julia'\''],
    versions: ['\'1.9'\'', '\''1.10'\'', '\''1.11'\''],
    aliases: ['\'jl'\''],
    defaultVersion: '\''1.10'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''julia'\'',
    config: {
      interpreter: '\''julia'\'',
      traceModule: '\''JuliaInterpreter'\'',
    },
  },
  {
    id: '\''elixir'\'',
    name: '\''elixir'\'',
    displayName: '\''Elixir'\'',
    extensions: ['\''.ex'\'', '\'''.exs'\''],
    mimeTypes: ['\''text/x-elixir'\''],
    versions: ['\'1.14'\'', '\''1.15'\'', '\''1.16'\'', '\''1.17'\''],
    aliases: ['\'ex'\''],
    defaultVersion: '\''1.16'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canStaticAnalysis'\'',
      '\''canCompile'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
      '\''canInspectObjects'\'',
      '\''canVisualizeStructures'\'',
    ]),
    adapterId: '\''elixir'\'',
    config: {
      compiler: '\''elixirc'\'',
      runtime: '\''elixir'\'',
      traceModule: '\''':dbg'\'',
    },
  },
  {
    id: '\''bash'\'',
    name: '\''bash'\'',
    displayName: '\''Bash'\'',
    extensions: ['\''.sh'\'', '\'''.bash'\'', '\'''.zsh'\''],
    mimeTypes: ['\''application/x-shellscript'\'', '\''text/x-shellscript'\''],
    versions: ['\'4.4'\'', '\''5.0'\'', '\''5.1'\'', '\''5.2'\''],
    aliases: ['\'sh'\'', '\''shell'\''],
    defaultVersion: '\''5.2'\'',
    capabilities: createCapabilitySet([
      '\''canEdit'\'',
      '\''canHighlight'\'',
      '\''canParse'\'',
      '\''canExecute'\'',
      '\''canTrace'\'',
      '\''canInspectVariables'\'',
    ]),
    adapterId: '\''bash'\'',
    config: {
      interpreter: '\''bash'\'',
      traceModule: '\''set -x'\'',
    },
  },
] as const;

export function getLanguageById(id: string): LanguageMetadata | undefined {
  return DEFAULT_LANGUAGE_CONFIGS.find((lang) => lang.id === id);
}

export function getLanguageByExtension(ext: string): LanguageMetadata | undefined {
  const normalized = ext.startsWith('\''.'\'') ? ext : '\'''.'\'' + ext;
  return DEFAULT_LANGUAGE_CONFIGS.find((lang) => lang.extensions.includes(normalized));
}

export function getLanguageByMimeType(mime: string): LanguageMetadata | undefined {
  return DEFAULT_LANGUAGE_CONFIGS.find((lang) => lang.mimeTypes.includes(mime));
}

export function getAllLanguages(): readonly LanguageMetadata[] {
  return DEFAULT_LANGUAGE_CONFIGS;
}

export function getSupportedCapabilities(): readonly LanguageCapability[] {
  return LANGUAGE_CAPABILITIES;
}
