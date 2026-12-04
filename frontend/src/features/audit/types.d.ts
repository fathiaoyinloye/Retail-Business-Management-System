export interface AuditEntryDto {
    auditId: number;
    actionType: string;
    relatedId: number | null;
    userId: number;
    beforeValues: string | null;
    afterValues: string | null;
    createdAt: string;
    description: string;
}
export interface SecurityAuditLogDto {
    auditId: number;
    actionType: string;
    userId: number;
    targetResource: string;
    beforeValues: string | null;
    afterValues: string | null;
    createdAt: string;
    description: string;
}
//# sourceMappingURL=types.d.ts.map