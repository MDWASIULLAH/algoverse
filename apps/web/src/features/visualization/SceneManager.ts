import * as THREE from 'three';
import { QualityLevel, Vector3, SceneObject } from './types/visualization';

export interface SceneManagerConfig {
  maxObjects: number;
  enableInstancing: boolean;
  enableFrustumCulling: boolean;
  enableLevelOfDetail: boolean;
}

export class SceneManager {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private config: SceneManagerConfig;
  private geometryCache = new Map<string, THREE.BufferGeometry>();
  private materialCache = new Map<string, THREE.Material>();
  private objectPool = new Map<string, THREE.Object3D[]>();
  private instancedMeshes = new Map<string, THREE.InstancedMesh>();
  private instanceCounts = new Map<string, number>();
  private disposeCallbacks = new Set<(object: THREE.Object3D) => void>();
  private quality: QualityLevel = 'high';

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    renderer: THREE.WebGLRenderer,
    config: Partial<SceneManagerConfig> = {}
  ) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.config = {
      maxObjects: config.maxObjects ?? 10000,
      enableInstancing: config.enableInstancing ?? true,
      enableFrustumCulling: config.enableFrustumCulling ?? true,
      enableLevelOfDetail: config.enableLevelOfDetail ?? true,
    };
  }

  setQuality(quality: QualityLevel): void {
    this.quality = quality;
    this.config.enableInstancing = quality !== 'low';
    this.config.enableFrustumCulling = quality !== 'low';
    this.config.enableLevelOfDetail = quality === 'high';
    this.rebuildInstancedMeshes();
  }

  getQuality(): QualityLevel {
    return this.quality;
  }

  createBoxGeometry(size: number = 1): THREE.BoxGeometry {
    const key = `box-${size}`;
    let geometry = this.geometryCache.get(key);
    if (!geometry) {
      geometry = new THREE.BoxGeometry(size, size, size);
      this.geometryCache.set(key, geometry);
    }
    return geometry;
  }

  createSphereGeometry(radius: number = 0.5, segments: number = 16): THREE.SphereGeometry {
    const key = `sphere-${radius}-${segments}`;
    let geometry = this.geometryCache.get(key);
    if (!geometry) {
      geometry = new THREE.SphereGeometry(radius, segments, segments);
      this.geometryCache.set(key, geometry);
    }
    return geometry;
  }

  createCylinderGeometry(radiusTop: number, radiusBottom: number, height: number, segments: number = 8): THREE.CylinderGeometry {
    const key = `cylinder-${radiusTop}-${radiusBottom}-${height}-${segments}`;
    let geometry = this.geometryCache.get(key);
    if (!geometry) {
      geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments);
      this.geometryCache.set(key, geometry);
    }
    return geometry;
  }

  createPlaneGeometry(width: number, height: number, segments: number = 1): THREE.PlaneGeometry {
    const key = `plane-${width}-${height}-${segments}`;
    let geometry = this.geometryCache.get(key);
    if (!geometry) {
      geometry = new THREE.PlaneGeometry(width, height, segments, segments);
      this.geometryCache.set(key, geometry);
    }
    return geometry;
  }

  createRingGeometry(innerRadius: number, outerRadius: number, segments: number = 8): THREE.RingGeometry {
    const key = `ring-${innerRadius}-${outerRadius}-${segments}`;
    let geometry = this.geometryCache.get(key);
    if (!geometry) {
      geometry = new THREE.RingGeometry(innerRadius, outerRadius, segments);
      this.geometryCache.set(key, geometry);
    }
    return geometry;
  }

  createTorusGeometry(radius: number, tube: number, radialSegments: number = 8, tubularSegments: number = 16): THREE.TorusGeometry {
    const key = `torus-${radius}-${tube}-${radialSegments}-${tubularSegments}`;
    let geometry = this.geometryCache.get(key);
    if (!geometry) {
      geometry = new THREE.TorusGeometry(radius, tube, radialSegments, tubularSegments);
      this.geometryCache.set(key, geometry);
    }
    return geometry;
  }

  createTextGeometry(text: string, size: number = 0.5): THREE.BufferGeometry {
    const key = `text-${text}-${size}`;
    let geometry = this.geometryCache.get(key);
    if (!geometry) {
      const shapes = this.generateTextShapes(text, size);
      geometry = new THREE.ShapeGeometry(shapes);
      this.geometryCache.set(key, geometry);
    }
    return geometry;
  }

  private generateTextShapes(text: string, size: number): THREE.Shape[] {
    const shapes: THREE.Shape[] = [];
    const fontSize = size;
    const charWidth = fontSize * 0.6;
    const charHeight = fontSize;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const x = i * charWidth;
      const shape = new THREE.Shape();
      shape.moveTo(x, 0);
      shape.lineTo(x + charWidth, 0);
      shape.lineTo(x + charWidth, charHeight);
      shape.lineTo(x, charHeight);
      shape.lineTo(x, 0);
      shapes.push(shape);
    }
    return shapes;
  }

  getMaterial(key: string, factory: () => THREE.Material): THREE.Material {
    let material = this.materialCache.get(key);
    if (!material) {
      material = factory();
      this.materialCache.set(key, material);
    }
    return material;
  }

  createStandardMaterial(color: string | number, options: Partial<{
    transparent: boolean;
    opacity: number;
    metalness: number;
    roughness: number;
    emissive: string | number;
    emissiveIntensity: number;
  }> = {}): THREE.MeshStandardMaterial {
    const key = `standard-${color}-${JSON.stringify(options)}`;
    return this.getMaterial(key, () => new THREE.MeshStandardMaterial({
      color,
      transparent: options.transparent ?? false,
      opacity: options.opacity ?? 1,
      metalness: options.metalness ?? 0.1,
      roughness: options.roughness ?? 0.8,
      emissive: options.emissive ?? 0x000000,
      emissiveIntensity: options.emissiveIntensity ?? 0,
    }));
  }

  createBasicMaterial(color: string | number, options: Partial<{
    transparent: boolean;
    opacity: number;
    wireframe: boolean;
  }> = {}): THREE.MeshBasicMaterial {
    const key = `basic-${color}-${JSON.stringify(options)}`;
    return this.getMaterial(key, () => new THREE.MeshBasicMaterial({
      color,
      transparent: options.transparent ?? false,
      opacity: options.opacity ?? 1,
      wireframe: options.wireframe ?? false,
    }));
  }

  createLineMaterial(color: string | number, options: Partial<{
    linewidth: number;
    dashed: boolean;
    dashSize: number;
    gapSize: number;
  }> = {}): THREE.LineBasicMaterial | THREE.LineDashedMaterial {
    const key = `line-${color}-${JSON.stringify(options)}`;
    return this.getMaterial(key, () => {
      if (options.dashed) {
        const material = new THREE.LineDashedMaterial({
          color,
          linewidth: options.linewidth ?? 1,
          dashSize: options.dashSize ?? 0.5,
          gapSize: options.gapSize ?? 0.25,
        });
        return material;
      }
      return new THREE.LineBasicMaterial({
        color,
        linewidth: options.linewidth ?? 1,
      });
    });
  }

  createSpriteMaterial(color: string | number, map?: THREE.Texture): THREE.SpriteMaterial {
    const key = `sprite-${color}-${JSON.stringify(options)}`;
    return this.getMaterial(key, () => new THREE.SpriteMaterial({
      color,
      map,
      transparent: true,
      depthTest: false,
    }));
  }

  acquireObject(type: string): THREE.Object3D | null {
    const pool = this.objectPool.get(type);
    if (pool && pool.length > 0) {
      const obj = pool.pop()!;
      obj.visible = true;
      return obj;
    }
    return null;
  }

  releaseObject(object: THREE.Object3D, type: string): void {
    if (this.scene.children.length >= this.config.maxObjects) {
      this.disposeObject(object);
      return;
    }
    object.visible = false;
    object.position.set(0, 0, 0);
    object.rotation.set(0, 0, 0);
    object.scale.set(1, 1, 1);
    const pool = this.objectPool.get(type) ?? [];
    pool.push(object);
    this.objectPool.set(type, pool);
  }

  disposeObject(object: THREE.Object3D): void {
    this.scene.remove(object);
    this.notifyDisposeCallbacks(object);
    if (object.geometry) object.geometry.dispose();
    if (object.material) {
      if (Array.isArray(object.material)) {
        object.material.forEach(m => m.dispose());
      } else {
        object.material.dispose();
      }
    }
  }

  createInstancedMesh(geometry: THREE.BufferGeometry, material: THREE.Material, count: number): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.instancedMeshes.set(geometry.uuid, mesh);
    this.instanceCounts.set(geometry.uuid, 0);
    this.scene.add(mesh);
    return mesh;
  }

  getInstancedMesh(geometryKey: string): THREE.InstancedMesh | undefined {
    return this.instancedMeshes.get(geometryKey);
  }

  addInstance(mesh: THREE.InstancedMesh, matrix: THREE.Matrix4, color?: THREE.Color): number {
    const geometryKey = mesh.geometry.uuid;
    const index = this.instanceCounts.get(geometryKey) ?? 0;
    if (index >= mesh.count) return -1;
    mesh.setMatrixAt(index, matrix);
    if (color) mesh.setColorAt(index, color);
    this.instanceCounts.set(geometryKey, index + 1);
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return index;
  }

  updateInstance(mesh: THREE.InstancedMesh, index: number, matrix: THREE.Matrix4, color?: THREE.Color): void {
    if (index < 0 || index >= mesh.count) return;
    mesh.setMatrixAt(index, matrix);
    if (color) mesh.setColorAt(index, color);
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  clearInstances(mesh: THREE.InstancedMesh): void {
    const geometryKey = mesh.geometry.uuid;
    this.instanceCounts.set(geometryKey, 0);
  }

  private rebuildInstancedMeshes(): void {
    for (const mesh of this.instancedMeshes.values()) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(m => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
    this.instancedMeshes.clear();
    this.instanceCounts.clear();
  }

  onObjectDispose(callback: (object: THREE.Object3D) => void): () => void {
    this.disposeCallbacks.add(callback);
    return () => this.disposeCallbacks.delete(callback);
  }

  private notifyDisposeCallbacks(object: THREE.Object3D): void {
    for (const callback of this.disposeCallbacks) {
      callback(object);
    }
  }

  frustumCull(object: THREE.Object3D): boolean {
    if (!this.config.enableFrustumCulling) return true;
    const frustum = new THREE.Frustum();
    const projScreenMatrix = new THREE.Matrix4();
    projScreenMatrix.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(projScreenMatrix);
    return frustum.intersectsObject(object);
  }

  getLevelOfDetail(distance: number): number {
    if (!this.config.enableLevelOfDetail) return 0;
    if (distance < 10) return 0;
    if (distance < 50) return 1;
    return 2;
  }

  createLODObject(
    highDetail: THREE.Object3D,
    mediumDetail: THREE.Object3D,
    lowDetail: THREE.Object3D,
    distances: [number, number] = [10, 50]
  ): THREE.LOD {
    const lod = new THREE.LOD();
    lod.addLevel(highDetail, distances[0]);
    lod.addLevel(mediumDetail, distances[1]);
    lod.addLevel(lowDetail, Infinity);
    return lod;
  }

  raycast(origin: THREE.Vector3, direction: THREE.Vector3, objects?: THREE.Object3D[]): THREE.Intersection[] {
    const raycaster = new THREE.Raycaster(origin, direction);
    const targets = objects ?? this.scene.children;
    return raycaster.intersectObjects(targets, true);
  }

  getScene(): THREE.Scene {
    return this.scene;
  }

  getCamera(): THREE.PerspectiveCamera {
    return this.camera;
  }

  getRenderer(): THREE.WebGLRenderer {
    return this.renderer;
  }

  dispose(): void {
    for (const pool of this.objectPool.values()) {
      for (const obj of pool) {
        this.disposeObject(obj);
      }
    }
    this.objectPool.clear();
    for (const geometry of this.geometryCache.values()) {
      geometry.dispose();
    }
    this.geometryCache.clear();
    for (const material of this.materialCache.values()) {
      material.dispose();
    }
    this.materialCache.clear();
    this.rebuildInstancedMeshes();
    this.disposeCallbacks.clear();
  }
}

