export enum Role {
    SUPER_ADMIN = 'SUPER_ADMIN',
    ADMIN = 'ADMIN',
    EMPLOYEE = 'EMPLOYEE',
    SENIOR_MANAGER = 'SENIOR_MANAGER',
    PROJECT_MANAGER = 'PROJECT_MANAGER',
    DEPARTMENT_MANAGER = 'DEPARTMENT_MANAGER',
    HR = 'HR',
}

export enum Gender {
    MALE = 'MALE',
    FEMALE = 'FEMALE',
    OTHER = 'OTHER',
}

export enum LeaveStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
    CANCELLED = 'CANCELLED',
}

export enum DocumentType {
    PAYSLIP = 'PAYSLIP',
    INSURANCE = 'INSURANCE',
    AGREEMENT = 'AGREEMENT',
    PF = 'PF',
    PERSONAL = 'PERSONAL',
    EDUCATIONAL = 'EDUCATIONAL',
    OTHER = 'OTHER',
}

export enum TaskStatus {
    PENDING = 'PENDING',
    IN_PROGRESS = 'IN_PROGRESS',
    SUBMITTED = 'SUBMITTED',
    COMPLETED = 'COMPLETED',
    REOPENED = 'REOPENED',
}

export enum SubmissionStatus {
    PENDING_REVIEW = 'PENDING_REVIEW',
    APPROVED = 'APPROVED',
    CHANGES_REQUESTED = 'CHANGES_REQUESTED',
}

export enum TicketStatus {
    OPEN = 'OPEN',
    IN_PROGRESS = 'IN_PROGRESS',
    RESOLVED = 'RESOLVED',
    REJECTED = 'REJECTED',
}

export interface User {
    id: string;
    email: string;
    role: Role;
    departmentId?: string;
    department?: { id: string; name: string };
    employee?: Employee;
    profileImage?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Employee {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    phone?: string;
    address?: string;
    jobTitle?: string;
    joinDate?: string;
    salary?: number;
    managerId?: string;
    gender: Gender;
    dob?: string;
    bloodGroup?: string;
    documents?: EmployeeDocument[];
    user?: User;
    leaveBalances?: LeaveBalance[];
    department?: {
        id: string;
        name: string;
    };
}

export interface EmployeeDocument {
    id: string;
    employeeId: string;
    type: DocumentType;
    title: string;
    fileUrl: string;
    uploadedByUserId: string;
    createdAt: string;
    uploadedBy?: User;
    storedFile?: {
        mimeType: string;
        filename: string;
    };
}

export interface Leave {
    id: string;
    employeeId: string;
    departmentId: string;
    type: string;
    reason?: string;
    startDate: string;
    endDate: string;
    status: LeaveStatus;
    requestedAt: string;
    respondedAt?: string;
    respondedBy?: string;
    isAutoApproved?: boolean;
    employee?: Employee;
    user?: User;
    department?: any;
}

export interface LeaveBalance {
    id: string;
    employeeId: string;
    year: number;
    type: string;
    total: number;
    used: number;
    remaining: number;
}

export interface Announcement {
    id: string;
    title: string;
    body: string;
    departmentId?: string;
    mediaUrl?: string;
    mediaType?: string;
    createdByUserId: string;
    createdAt: string;
    createdBy: {
        email: string;
        role: Role;
        employee?: {
            firstName: string;
            lastName: string;
        };
    };
}

export interface TaskSubmission {
    id: string;
    taskId: string;
    employeeId: string;
    content: string;
    fileUrl?: string;
    submittedAt: string;
    reviewedByUserId?: string;
    reviewComment?: string;
    status: SubmissionStatus;
    employee?: Employee;
    reviewedBy?: User;
}

export interface TaskDailyReport {
    id: string;
    taskId: string;
    employeeId: string;
    progress: number;
    hoursSpent: number;
    description: string;
    createdAt: string;
}

export interface Task {
    id: string;
    title: string;
    description?: string;
    status: TaskStatus;
    priority?: string; // Should be TaskPriority enum but string is safer for now if enum not exported
    dueDate?: string;
    employeeId: string;
    assignedByUserId: string;
    createdAt: string;
    fileUrl?: string;
    employee?: Employee;
    assignedBy?: {
        email: string;
        employee?: {
            firstName: string;
            lastName: string;
        };
    };
    submissions?: TaskSubmission[];
    dailyReports?: TaskDailyReport[];
}

export interface SupportTicket {
    id: string;
    subject: string;
    description: string;
    status: TicketStatus;
    priority?: string;
    category?: string;
    resolution?: string;
    attachmentUrl?: string;
    createdAt: string;
    resolvedAt?: string;
    employee?: Employee;
    user?: User;
}

export interface PerformanceReport {
    id: string;
    employeeId: string;
    title: string;
    projectName: string;
    periodStart: string;
    periodEnd: string;
    fileUrl: string;
    rating?: number;
    feedback?: string;
    createdAt: string;
    employee?: Employee;
    // Frontend expects reviewer. Backend doesn't have it.
    reviewer?: {
        firstName: string;
        lastName: string;
    };
}

export interface Notification {
    id: string;
    title: string;
    message: string; // Backend uses 'body'
    body?: string;
    type: string; // Backend doesn't have type? Schema: Notification { title, body, read, ... }
    // Frontend uses type (INFO, SUCCESS, etc).
    isRead: boolean; // Backend uses 'read'
    read?: boolean;
    createdAt: string;
}

export interface AuthResponse {
    access_token: string;
    user: User;
}

export enum ProjectStatus {
    ACTIVE = 'ACTIVE',
    COMPLETED = 'COMPLETED',
    TERMINATED = 'TERMINATED',
    PENDING_TERMINATION = 'PENDING_TERMINATION',
}

export enum ReportStatus {
    PENDING = 'PENDING',
    VERIFIED_L1 = 'VERIFIED_L1',
    VERIFIED_L2 = 'VERIFIED_L2',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
}

export enum TerminationStatus {
    PENDING_APPROVAL = 'PENDING_APPROVAL',
    APPROVED_BY_ADMINS = 'APPROVED_BY_ADMINS',
    APPROVED_BY_HR = 'APPROVED_BY_HR',
    PENDING_CEO = 'PENDING_CEO',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
}

export interface ProjectDepartment {
    id: string;
    projectId: string;
    departmentId: string;
    department: { id: string; name: string };
    assignedAt: string;
}

export interface ProjectReport {
    id: string;
    projectId: string;
    employeeId: string;
    title: string;
    content?: string;
    fileUrl?: string;
    status: ReportStatus;
    verifiedByL1Id?: string;
    verifiedByL2Id?: string;
    createdAt: string;
    employee?: Employee;
}

export interface ProjectTerminationRequest {
    id: string;
    projectId: string;
    reason: string;
    teamLeadApproved: boolean;
    pmApproved: boolean;
    seniorPmApproved: boolean;
    hrApproved: boolean;
    ceoApproved: boolean;
    descriptionReport?: string;
    proofUrl?: string;
    discussionReport?: string;
    isOnline: boolean;
    status: TerminationStatus;
    createdAt: string;
}

export interface Project {
    id: string;
    title: string;
    description?: string;
    deadline?: string;
    status: ProjectStatus;
    seniorManagerId?: string;
    projectManagerId?: string;
    seniorManager?: User;
    projectManager?: User;
    departments?: ProjectDepartment[];
    reports?: ProjectReport[];
    terminationRequest?: ProjectTerminationRequest;
    createdAt: string;
    updatedAt: string;
}

