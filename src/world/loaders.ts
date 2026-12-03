import { type WebGLRenderer } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js'
import { useLoader, useThree } from '@react-three/fiber'

const BASE = import.meta.env.BASE_URL
/** Dekoder dihosting sendiri (public/draco, public/basis) supaya tidak bergantung CDN. */
export const DRACO_PATH = `${BASE}draco/`
export const BASIS_PATH = `${BASE}basis/`

let ktx2: KTX2Loader | null = null
export function ktx2Loader(gl: WebGLRenderer): KTX2Loader {
  if (!ktx2) ktx2 = new KTX2Loader().setTranscoderPath(BASIS_PATH).detectSupport(gl)
  return ktx2
}

let draco: DRACOLoader | null = null

/** Pasang Draco, meshopt, dan KTX2 pada sebuah GLTFLoader. */
export function configureLoader(loader: GLTFLoader, gl: WebGLRenderer): GLTFLoader {
  if (!draco) draco = new DRACOLoader().setDecoderPath(DRACO_PATH)
  loader.setDRACOLoader(draco)
  loader.setMeshoptDecoder(MeshoptDecoder)
  return loader.setKTX2Loader(ktx2Loader(gl))
}

/** Muat GLB (meshopt, Draco, KTX2) sebagai hook Suspense. */
export function useModel(url: string) {
  const gl = useThree((s) => s.gl)
  return useLoader(GLTFLoader, url, (l) => {
    configureLoader(l, gl)
  })
}
