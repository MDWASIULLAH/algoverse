import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Component, Suspense, useRef } from 'react';
import type { Group } from 'three';
function OrbitModel(){const scene=useGLTF('/assets/knowledge-orbit.glb').scene;const ref=useRef<Group>(null);useFrame((_,delta)=>{if(ref.current)ref.current.rotation.z+=delta*.075;});return <group ref={ref} rotation={[.24,0,0]} scale={1.18}><primitive object={scene}/></group>;}
class RenderBoundary extends Component<{children:React.ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}render(){return this.state.failed?null:this.props.children;}}
export function HeroOrbit(){return <div className="hero-art" aria-hidden="true"><img src="/assets/knowledge-orbit.png" alt="" className="hero-art-fallback"/><RenderBoundary><Suspense fallback={null}><Canvas frameloop="always" camera={{position:[0,-9,5.3],fov:45}} dpr={[1,1.5]} gl={{alpha:true,antialias:true}}><ambientLight intensity={2.3}/><pointLight position={[3,-5,5]} intensity={70} color="#ad83ff"/><pointLight position={[-4,2,3]} intensity={45} color="#45d9fb"/><OrbitModel/></Canvas></Suspense></RenderBoundary></div>}
