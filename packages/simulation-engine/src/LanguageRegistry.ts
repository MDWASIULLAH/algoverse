import type {
  LanguageMetadata,
  LanguageCapabilityFlag,
  LanguageCapabilitySet,
} from '\''./LanguageCapabilities'\'';
import type {
  LanguageAdapter,
  LanguageAdapterConfig,
  LanguageCapabilitySet as AdapterCapabilitySet,
} from '\''./LanguageAdapter'\'';
import {
  getAllLanguages,
  getLanguageById,
  getLanguageByExtension,
  getLanguageByMimeType,
  createCapabilitySet,
  hasCapability,
  getMissingCapabilities,
} from '\''./LanguageCapabilities'\'';

export interface AdapterRegistration {
  adapterId: string;
  languageIds: string[];
  factory: () => Promise<LanguageAdapter>;
  capabilities: AdapterCapabilitySet;
  priority: number;
  metadata?: Record<string, unknown>;
}

export interface LanguageQuery {
  capability?: LanguageCapabilityFlag;
  capabilities?: LanguageCapabilityFlag[];
  extension?: string;
  mimeType?: string;
  adapterId?: string;
  version?: string;
}

export interface LanguageRegistryEvents {
  onLanguageRegistered?: (language: LanguageMetadata) => void;
  onLanguageUnregistered?: (languageId: string) => void;
  onAdapterRegistered?: (registration: AdapterRegistration) => void;
  onAdapterUnregistered?: (adapterId: string) => void;
  onCapabilityChanged?: (languageId: string, capability: LanguageCapabilityFlag, enabled: boolean) => void;
}

export class LanguageRegistry {
  private languages = new Map<string, LanguageMetadata>();
  private adapters = new Map<string, AdapterRegistration>();
  private adapterInstances = new Map<string, LanguageAdapter>();
  private events: LanguageRegistryEvents = {};
  private initialized = false;

  constructor(events?: LanguageRegistryEvents) {
    this.events = events || {};
    this.registerDefaultLanguages();
  }

  private registerDefaultLanguages(): void {
    for (const language of getAllLanguages()) {
      this.languages.set(language.id, language);
    }
    this.initialized = true;
  }

  setEvents(events: LanguageRegistryEvents): void {
    this.events = { ...this.events, ...events };
  }

  registerLanguage(language: LanguageMetadata): void {
    if (this.languages.has(language.id)) {
      throw new Error(`Language ${language.id} already registered`);
    }
    this.languages.set(language.id, language);
    this.events.onLanguageRegistered?.(language);
  }

  unregisterLanguage(languageId: string): boolean {
    const language = this.languages.get(languageId);
    if (!language) {
      return false;
    }
    this.languages.delete(languageId);
    this.events.onLanguageUnregistered?.(languageId);
    return true;
  }

  getLanguage(languageId: string): LanguageMetadata | undefined {
    return this.languages.get(languageId) || getLanguageById(languageId);
  }

  getLanguageByExtension(ext: string): LanguageMetadata | undefined {
    const normalized = ext.startsWith('.') ? ext : '.' + ext;
    for (const lang of this.languages.values()) {
      if (lang.extensions.includes(normalized)) {
        return lang;
      }
    }
    return getLanguageByExtension(ext);
  }

  getLanguageByMimeType(mime: string): LanguageMetadata | undefined {
    for (const lang of this.languages.values()) {
      if (lang.mimeTypes.includes(mime)) {
        return lang;
      }
    }
    return getLanguageByMimeType(mime);
  }

  getAllLanguages(): readonly LanguageMetadata[] {
    return Array.from(this.languages.values());
  }

  getLanguagesByCapability(capability: LanguageCapabilityFlag): LanguageMetadata[] {
    const results: LanguageMetadata[] = [];
    for (const lang of this.languages.values()) {
      if (hasCapability(lang.capabilities, capability)) {
        results.push(lang);
      }
    }
    return results;
  }

  getLanguagesByCapabilities(capabilities: LanguageCapabilityFlag[]): LanguageMetadata[] {
    const results: LanguageMetadata[] = [];
    for (const lang of this.languages.values()) {
      if (capabilities.every((cap) => hasCapability(lang.capabilities, cap))) {
        results.push(lang);
      }
    }
    return results;
  }

  registerAdapter(registration: AdapterRegistration): void {
    if (this.adapters.has(registration.adapterId)) {
      throw new Error(`Adapter ${registration.adapterId} already registered`);
    }
    this.adapters.set(registration.adapterId, registration);
    this.events.onAdapterRegistered?.(registration);
  }

  unregisterAdapter(adapterId: string): boolean {
    const registration = this.adapters.get(adapterId);
    if (!registration) {
      return false;
    }
    this.adapters.delete(adapterId);
    this.adapterInstances.delete(adapterId);
    this.events.onAdapterUnregistered?.(adapterId);
    return true;
  }

  getAdapterRegistration(adapterId: string): AdapterRegistration | undefined {
    return this.adapters.get(adapterId);
  }

  getAdapterRegistrationsForLanguage(languageId: string): AdapterRegistration[] {
    const results: AdapterRegistration[] = [];
    for (const registration of this.adapters.values()) {
      if (registration.languageIds.includes(languageId)) {
        results.push(registration);
      }
    }
    return results.sort((a, b) => b.priority - a.priority);
  }

  getAllAdapterRegistrations(): readonly AdapterRegistration[] {
    return Array.from(this.adapters.values());
  }

  async getAdapter(languageId: string): Promise<LanguageAdapter | null> {
    const registrations = this.getAdapterRegistrationsForLanguage(languageId);
    if (registrations.length === 0) {
      return null;
    }

    const registration = registrations[0];
    let instance = this.adapterInstances.get(registration.adapterId);

    if (!instance) {
      instance = await registration.factory();
      this.adapterInstances.set(registration.adapterId, instance);
    }

    return instance;
  }

  async getAdapterById(adapterId: string): Promise<LanguageAdapter | null> {
    const registration = this.adapters.get(adapterId);
    if (!registration) {
      return null;
    }

    let instance = this.adapterInstances.get(adapterId);
    if (!instance) {
      instance = await registration.factory();
      this.adapterInstances.set(adapterId, instance);
    }

    return instance;
  }

  async initializeAdapter(
    languageId: string,
    config: LanguageAdapterConfig
  ): Promise<LanguageAdapter | null> {
    const adapter = await this.getAdapter(languageId);
    if (!adapter) {
      return null;
    }

    await adapter.initialize(config);
    return adapter;
  }

  async shutdownAdapter(adapterId: string): Promise<void> {
    const instance = this.adapterInstances.get(adapterId);
    if (instance) {
      await instance.shutdown();
      this.adapterInstances.delete(adapterId);
    }
  }

  async shutdownAllAdapters(): Promise<void> {
    for (const [adapterId, instance] of this.adapterInstances.entries()) {
      await instance.shutdown();
    }
    this.adapterInstances.clear();
  }

  hasCapability(languageId: string, capability: LanguageCapabilityFlag): boolean {
    const language = this.getLanguage(languageId);
    if (!language) {
      return false;
    }
    return hasCapability(language.capabilities, capability);
  }

  getMissingCapabilities(languageId: string, required: LanguageCapabilityFlag[]): LanguageCapabilityFlag[] {
    const language = this.getLanguage(languageId);
    if (!language) {
      return required;
    }
    return getMissingCapabilities(language.capabilities, required);
  }

  enableCapability(languageId: string, capability: LanguageCapabilityFlag): boolean {
    const language = this.languages.get(languageId);
    if (!language) {
      return false;
    }

    const newCapabilities = new Set(language.capabilities);
    newCapabilities.add(capability);

    const updatedLanguage: LanguageMetadata = {
      ...language,
      capabilities: newCapabilities,
    };

    this.languages.set(languageId, updatedLanguage);
    this.events.onCapabilityChanged?.(languageId, capability, true);
    return true;
  }

  disableCapability(languageId: string, capability: LanguageCapabilityFlag): boolean {
    const language = this.languages.get(languageId);
    if (!language) {
      return false;
    }

    const newCapabilities = new Set(language.capabilities);
    newCapabilities.delete(capability);

    const updatedLanguage: LanguageMetadata = {
      ...language,
      capabilities: newCapabilities,
    };

    this.languages.set(languageId, updatedLanguage);
    this.events.onCapabilityChanged?.(languageId, capability, false);
    return true;
  }

  queryLanguages(query: LanguageQuery): LanguageMetadata[] {
    let results = this.getAllLanguages();

    if (query.capability) {
      results = results.filter((lang) => hasCapability(lang.capabilities, query.capability!));
    }

    if (query.capabilities) {
      results = results.filter((lang) =>
        query.capabilities!.every((cap) => hasCapability(lang.capabilities, cap))
      );
    }

    if (query.extension) {
      results = results.filter((lang) =>
        lang.extensions.includes(query.extension!.startsWith('.') ? query.extension! : '.' + query.extension!)
      );
    }

    if (query.mimeType) {
      results = results.filter((lang) => lang.mimeTypes.includes(query.mimeType!));
    }

    if (query.adapterId) {
      results = results.filter((lang) => lang.adapterId === query.adapterId);
    }

    if (query.version) {
      results = results.filter((lang) => lang.versions.includes(query.version!));
    }

    return results;
  }

  getLanguageDisplayName(languageId: string): string {
    const language = this.getLanguage(languageId);
    return language?.displayName || languageId;
  }

  getLanguageExtensions(languageId: string): readonly string[] {
    const language = this.getLanguage(languageId);
    return language?.extensions || [];
  }

  getLanguageMimeTypes(languageId: string): readonly string[] {
    const language = this.getLanguage(languageId);
    return language?.mimeTypes || [];
  }

  getLanguageVersions(languageId: string): readonly string[] {
    const language = this.getLanguage(languageId);
    return language?.versions || [];
  }

  getDefaultVersion(languageId: string): string | undefined {
    const language = this.getLanguage(languageId);
    return language?.defaultVersion;
  }

  getAdapterCapabilities(adapterId: string): AdapterCapabilitySet | undefined {
    const registration = this.adapters.get(adapterId);
    return registration?.capabilities;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  getStats(): RegistryStats {
    return {
      languageCount: this.languages.size,
      adapterCount: this.adapters.size,
      initializedAdapterCount: this.adapterInstances.size,
      capabilitiesSupported: this.getSupportedCapabilities(),
    };
  }

  private getSupportedCapabilities(): LanguageCapabilityFlag[] {
    const capabilities = new Set<LanguageCapabilityFlag>();
    for (const lang of this.languages.values()) {
      for (const cap of lang.capabilities) {
        capabilities.add(cap);
      }
    }
    return Array.from(capabilities);
  }
}

export interface RegistryStats {
  languageCount: number;
  adapterCount: number;
  initializedAdapterCount: number;
  capabilitiesSupported: LanguageCapabilityFlag[];
}

export const globalLanguageRegistry = new LanguageRegistry();

export function getGlobalRegistry(): LanguageRegistry {
  return globalLanguageRegistry;
}
