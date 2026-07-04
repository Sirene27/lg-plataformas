import { User, Department, Subdepartment, AccessEntry, HistoryEntry } from '@/types';

export interface TenantBranding {
  companyName: string;
  tagline: string;
  shortName: string;
}

export interface TenantDataset {
  id: string;
  branding: TenantBranding;
  users: User[];
  departments: Department[];
  subdepartments: Subdepartment[];
  accesses: AccessEntry[];
  history: HistoryEntry[];
  passwords: Record<string, string>;
}

const linaGuarinTenant: TenantDataset = {
  id: 'lina-guarin',
  branding: {
    companyName: 'LINA GUARÍN',
    tagline: 'ESTRATEGIA · VISIÓN · IMPACTO',
    shortName: 'Lina Guarín',
  },
  users: [
    {
      id: 'lg-u1',
      name: 'Lina Guarín',
      email: 'lina@linaguarin.com',
      role: 'admin',
      departmentIds: [],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-01-10',
    },
    {
      id: 'lg-u2',
      name: 'Camila Estratega',
      email: 'camila@linaguarin.com',
      role: 'leader',
      departmentIds: ['lg-d1'],
      subdepartmentIds: ['lg-sd1'],
      active: true,
      createdAt: '2025-02-01',
    },
    {
      id: 'lg-u3',
      name: 'Andrés Consultor',
      email: 'andres@linaguarin.com',
      role: 'user',
      departmentIds: ['lg-d1'],
      subdepartmentIds: ['lg-sd2'],
      active: true,
      createdAt: '2025-02-15',
    },
    {
      id: 'lg-u4',
      name: 'Valentina Ops',
      email: 'valentina@linaguarin.com',
      role: 'user',
      departmentIds: ['lg-d2'],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-03-01',
    },
  ],
  departments: [
    { id: 'lg-d1', name: 'Estrategia', description: 'Consultoría y planificación', active: true, createdAt: '2025-01-10' },
    { id: 'lg-d2', name: 'Operaciones', description: 'Ejecución y entregables', active: true, createdAt: '2025-01-10' },
    { id: 'lg-d3', name: 'Comunicación', description: 'Marca y contenidos', active: true, createdAt: '2025-01-10' },
  ],
  subdepartments: [
    { id: 'lg-sd1', departmentId: 'lg-d1', name: 'Visión corporativa', description: '', active: true, createdAt: '2025-01-12' },
    { id: 'lg-sd2', departmentId: 'lg-d1', name: 'Impacto', description: '', active: true, createdAt: '2025-01-12' },
    { id: 'lg-sd3', departmentId: 'lg-d2', name: 'Proyectos', description: '', active: true, createdAt: '2025-01-12' },
  ],
  accesses: [
    {
      id: 'lg-a1',
      platformName: 'Notion',
      category: 'Productividad',
      url: 'https://notion.so',
      username: 'lina@linaguarin.com',
      password: 'Demo2025!',
      authMethod: 'password',
      googleAccount: '',
      notes: 'Espacio de trabajo principal',
      departmentIds: ['lg-d1', 'lg-d2'],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-01-15',
      updatedAt: '2025-01-15',
    },
    {
      id: 'lg-a2',
      platformName: 'Figma',
      category: 'Diseño',
      url: 'https://figma.com',
      username: '',
      password: '',
      authMethod: 'google',
      googleAccount: 'lina@linaguarin.com',
      notes: '',
      departmentIds: ['lg-d3'],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-01-15',
      updatedAt: '2025-01-15',
    },
    {
      id: 'lg-a3',
      platformName: 'Calendly',
      category: 'Agenda',
      url: 'https://calendly.com',
      username: 'lina@linaguarin.com',
      password: 'Demo2025!',
      authMethod: 'password',
      googleAccount: '',
      notes: '',
      departmentIds: ['lg-d1'],
      subdepartmentIds: ['lg-sd1'],
      active: true,
      createdAt: '2025-02-01',
      updatedAt: '2025-02-01',
    },
    {
      id: 'lg-a4',
      platformName: 'LinkedIn Campaign',
      category: 'Marketing',
      url: 'https://linkedin.com',
      username: 'camila@linaguarin.com',
      password: 'Demo2025!',
      authMethod: 'password',
      googleAccount: '',
      notes: 'Cuenta de campañas',
      departmentIds: ['lg-d3'],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-02-10',
      updatedAt: '2025-02-10',
    },
  ],
  history: [
    {
      id: 'lg-h1',
      action: 'create',
      entityType: 'access',
      entityName: 'Notion',
      performedBy: 'Lina Guarín',
      details: 'Acceso de demostración creado',
      timestamp: '2025-03-01T10:00:00.000Z',
    },
  ],
  passwords: {
    'lina@linaguarin.com': 'Demo2025!',
    'camila@linaguarin.com': 'Demo2025!',
    'andres@linaguarin.com': 'Demo2025!',
    'valentina@linaguarin.com': 'Demo2025!',
  },
};

const novaConsultoresTenant: TenantDataset = {
  id: 'nova-consultores',
  branding: {
    companyName: 'NOVA CONSULTORES',
    tagline: 'INNOVACIÓN · CRECIMIENTO · RESULTADOS',
    shortName: 'Nova',
  },
  users: [
    {
      id: 'nv-u1',
      name: 'María Solano',
      email: 'maria@novaconsultores.com',
      role: 'admin',
      departmentIds: [],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-01-08',
    },
    {
      id: 'nv-u2',
      name: 'Diego Ríos',
      email: 'diego@novaconsultores.com',
      role: 'leader',
      departmentIds: ['nv-d1'],
      subdepartmentIds: ['nv-sd1'],
      active: true,
      createdAt: '2025-01-20',
    },
    {
      id: 'nv-u3',
      name: 'Paula Méndez',
      email: 'paula@novaconsultores.com',
      role: 'user',
      departmentIds: ['nv-d2'],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-02-05',
    },
    {
      id: 'nv-u4',
      name: 'Tomás Vega',
      email: 'tomas@novaconsultores.com',
      role: 'user',
      departmentIds: ['nv-d1', 'nv-d3'],
      subdepartmentIds: ['nv-sd2'],
      active: true,
      createdAt: '2025-02-18',
    },
    {
      id: 'nv-u5',
      name: 'Isabel Cruz',
      email: 'isabel@novaconsultores.com',
      role: 'user',
      departmentIds: ['nv-d3'],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-03-02',
    },
  ],
  departments: [
    { id: 'nv-d1', name: 'Consultoría', description: 'Proyectos con clientes', active: true, createdAt: '2025-01-08' },
    { id: 'nv-d2', name: 'Finanzas', description: 'Control y reportes', active: true, createdAt: '2025-01-08' },
    { id: 'nv-d3', name: 'Tecnología', description: 'Herramientas y sistemas', active: true, createdAt: '2025-01-08' },
  ],
  subdepartments: [
    { id: 'nv-sd1', departmentId: 'nv-d1', name: 'Clientes enterprise', description: '', active: true, createdAt: '2025-01-10' },
    { id: 'nv-sd2', departmentId: 'nv-d1', name: 'Startups', description: '', active: true, createdAt: '2025-01-10' },
    { id: 'nv-sd3', departmentId: 'nv-d3', name: 'Infraestructura', description: '', active: true, createdAt: '2025-01-10' },
  ],
  accesses: [
    {
      id: 'nv-a1',
      platformName: 'Slack',
      category: 'Comunicación',
      url: 'https://slack.com',
      username: 'maria@novaconsultores.com',
      password: 'Nova2025!',
      authMethod: 'password',
      googleAccount: '',
      notes: 'Workspace principal',
      departmentIds: ['nv-d1', 'nv-d2', 'nv-d3'],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-01-12',
      updatedAt: '2025-01-12',
    },
    {
      id: 'nv-a2',
      platformName: 'HubSpot',
      category: 'CRM',
      url: 'https://hubspot.com',
      username: 'diego@novaconsultores.com',
      password: 'Nova2025!',
      authMethod: 'password',
      googleAccount: '',
      notes: '',
      departmentIds: ['nv-d1'],
      subdepartmentIds: ['nv-sd1'],
      active: true,
      createdAt: '2025-01-15',
      updatedAt: '2025-01-15',
    },
    {
      id: 'nv-a3',
      platformName: 'Google Workspace',
      category: 'Productividad',
      url: 'https://workspace.google.com',
      username: '',
      password: '',
      authMethod: 'google',
      googleAccount: 'maria@novaconsultores.com',
      notes: '',
      departmentIds: ['nv-d1', 'nv-d2', 'nv-d3'],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-01-15',
      updatedAt: '2025-01-15',
    },
    {
      id: 'nv-a4',
      platformName: 'QuickBooks',
      category: 'Contabilidad',
      url: 'https://quickbooks.intuit.com',
      username: 'paula@novaconsultores.com',
      password: 'Nova2025!',
      authMethod: 'password',
      googleAccount: '',
      notes: '',
      departmentIds: ['nv-d2'],
      subdepartmentIds: [],
      active: true,
      createdAt: '2025-02-01',
      updatedAt: '2025-02-01',
    },
    {
      id: 'nv-a5',
      platformName: 'GitHub',
      category: 'Desarrollo',
      url: 'https://github.com',
      username: 'tomas@novaconsultores.com',
      password: '',
      authMethod: 'google',
      googleAccount: 'tomas@novaconsultores.com',
      notes: 'Organización Nova-Tech',
      departmentIds: ['nv-d3'],
      subdepartmentIds: ['nv-sd3'],
      active: true,
      createdAt: '2025-02-10',
      updatedAt: '2025-02-10',
    },
  ],
  history: [
    {
      id: 'nv-h1',
      action: 'create',
      entityType: 'department',
      entityName: 'Consultoría',
      performedBy: 'María Solano',
      details: 'Estructura inicial de la empresa',
      timestamp: '2025-01-08T14:00:00.000Z',
    },
    {
      id: 'nv-h2',
      action: 'create',
      entityType: 'access',
      entityName: 'Slack',
      performedBy: 'Diego Ríos',
      details: 'Acceso compartido del equipo',
      timestamp: '2025-01-12T09:30:00.000Z',
    },
  ],
  passwords: {
    'maria@novaconsultores.com': 'Nova2025!',
    'diego@novaconsultores.com': 'Nova2025!',
    'paula@novaconsultores.com': 'Nova2025!',
    'tomas@novaconsultores.com': 'Nova2025!',
    'isabel@novaconsultores.com': 'Nova2025!',
  },
};

const TENANTS: TenantDataset[] = [linaGuarinTenant, novaConsultoresTenant];

const ADMIN_EMAIL_MAP: Record<string, string> = {
  'lina@linaguarin.com': 'lina-guarin',
  'admin@linaguarin.com': 'lina-guarin',
  'lina.guarin@linaguarin.com': 'lina-guarin',
  'maria@novaconsultores.com': 'nova-consultores',
  'admin@novaconsultores.com': 'nova-consultores',
};

export const DEFAULT_ADMIN_EMAIL = 'lina@linaguarin.com';

export function resolveTenantId(adminEmail: string): string {
  const key = adminEmail.toLowerCase().trim();
  if (ADMIN_EMAIL_MAP[key]) return ADMIN_EMAIL_MAP[key];
  if (key.includes('linaguarin')) return 'lina-guarin';
  if (key.includes('novaconsultores') || key.includes('nova')) return 'nova-consultores';
  return 'lina-guarin';
}

export function getTenantByAdminEmail(adminEmail: string): TenantDataset {
  const id = resolveTenantId(adminEmail);
  return TENANTS.find(t => t.id === id) ?? linaGuarinTenant;
}

export function cloneTenantData(tenant: TenantDataset) {
  return {
    users: structuredClone(tenant.users),
    departments: structuredClone(tenant.departments),
    subdepartments: structuredClone(tenant.subdepartments),
    accesses: structuredClone(tenant.accesses),
    history: structuredClone(tenant.history),
    passwords: { ...tenant.passwords },
  };
}
