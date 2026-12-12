import '@testing-library/jest-dom'


import { vi } from 'vitest'





vi.mock('react-router-dom', async () => {


  const actual = await vi.importActual('react-router-dom')


  return {


    ...actual,


    useNavigate: () => vi.fn(),


    useLocation: () => ({ pathname: '/', search: '', hash: '', state: null }),


    useParams: () => ({}),


    useSearchParams: () => [new URLSearchParams(), vi.fn()],


  }


})





vi.mock('@tanstack/react-query', async () => {


  const actual = await vi.importActual('@tanstack/react-query')


  return {


    ...actual,


    useQuery: vi.fn(),


    useMutation: vi.fn(),


    useQueryClient: () => ({


      invalidateQueries: vi.fn(),


      setQueryData: vi.fn(),


      getQueryData: vi.fn(),


    }),


  }


})





Object.defineProperty(window, 'matchMedia', {


  writable: true,


  value: vi.fn().mockImplementation((query) => ({


    matches: false,


    media: query,


    addListener: vi.fn(),


    removeListener: vi.fn(),


    addEventListener: vi.fn(),


    removeEventListener: vi.fn(),


    dispatchEvent: vi.fn(),


  })),


})





Object.defineProperty(window, 'ResizeObserver', {


  writable: true,


  value: vi.fn().mockImplementation(() => ({


    observe: vi.fn(),


    unobserve: vi.fn(),


    disconnect: vi.fn(),


  })),


})





Object.defineProperty(window, 'scrollTo', {


  writable: true,


  value: vi.fn(),


})





HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({


  fillRect: vi.fn(),


  clearRect: vi.fn(),


  getImageData: vi.fn(() => ({ data: [] })),


  putImageData: vi.fn(),


  drawImage: vi.fn(),


  save: vi.fn(),


  restore: vi.fn(),


  scale: vi.fn(),


  rotate: vi.fn(),


  translate: vi.fn(),


  transform: vi.fn(),


  beginPath: vi.fn(),


  moveTo: vi.fn(),


  lineTo: vi.fn(),


  closePath: vi.fn(),


  stroke: vi.fn(),


  fill: vi.fn(),


  arc: vi.fn(),


  rect: vi.fn(),


  measureText: vi.fn(() => ({ width: 0 })),


  fillText: vi.fn(),


  strokeText: vi.fn(),


})





global.ResizeObserver = vi.fn().mockImplementation(() => ({


  observe: vi.fn(),


  unobserve: vi.fn(),


  disconnect: vi.fn(),


}))





export const mockAuthStore = {


  user: null,


  token: null,


  isAuthenticated: false,


  login: vi.fn(),


  logout: vi.fn(),


  register: vi.fn(),


  refreshToken: vi.fn(),


}





export const mockProjectStore = {


  projects: [],


  currentProject: null,


  fetchProjects: vi.fn(),


  createProject: vi.fn(),


  updateProject: vi.fn(),


  deleteProject: vi.fn(),


  setCurrentProject: vi.fn(),


}





export const mockEditorStore = {


  files: {},


  activeFile: null,


  openFile: vi.fn(),


  closeFile: vi.fn(),


  saveFile: vi.fn(),


  setContent: vi.fn(),


}





export const mockExecutionStore = {


  runs: [],


  currentRun: null,


  execute: vi.fn(),


  cancel: vi.fn(),


  fetchRuns: vi.fn(),


}





export const renderWithProviders = (


  ui: React.ReactElement,


  options: {


    authStore?: typeof mockAuthStore


    projectStore?: typeof mockProjectStore


    editorStore?: typeof mockEditorStore


    executionStore?: typeof mockExecutionStore


  } = {}


) => {


  const { render } = require('@testing-library/react')


  return render(ui, {


    wrapper: ({ children }) => children,


    ...options,


  })


}





export const createMockUser = (overrides = {}) => ({


  id: 'user-1',


  email: 'test@example.com',


  username: 'testuser',


  full_name: 'Test User',


  role: 'USER',


  is_active: true,


  is_email_verified: true,


  created_at: new Date().toISOString(),


  updated_at: new Date().toISOString(),


  ...overrides,


})





export const createMockProject = (overrides = {}) => ({


  id: 'project-1',


  name: 'Test Project',


  description: 'A test project',


  owner_id: 'user-1',


  is_public: false,


  tags: [],


  language: 'python',


  files: {},


  created_at: new Date().toISOString(),


  updated_at: new Date().toISOString(),


  ...overrides,


})





export const createMockExecutionRun = (overrides = {}) => ({


  id: 'run-1',


  project_id: 'project-1',


  user_id: 'user-1',


  source_code: 'print(1)',
  language: 'python',


  status: 'pending',


  input_data: null,


  output_data: null,


  error_message: null,


  started_at: null,


  completed_at: null,


  created_at: new Date().toISOString(),


  ...overrides,


})





export const waitFor = async (callback: () => void, options?: { timeout?: number; interval?: number }) => {


  const { timeout = 1000, interval = 50 } = options || {}


  const start = Date.now()


  


  while (Date.now() - start < timeout) {


    try {


      callback()


      return


    } catch (e) {


      await new Promise((resolve) => setTimeout(resolve, interval))


    }


  }


  


  callback()


}





export const act = async (callback: () => Promise<void> | void) => {


  await callback()


  await new Promise((resolve) => setTimeout(resolve, 0))


}


