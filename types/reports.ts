export type ReportType = 
  | "compliance_health_score" 
  | "annual_tax_summary" 
  | "gst_reconciliation" 
  | "turnover_analysis" 
  | "tds_quarterly_summary";

export interface ComplianceReport {
  id: string;
  clientId: string;
  reportType: ReportType;
  financialYear: string;
  generatedDate: string;
  overallScore: number; // 0 - 100
  summary: string;
  keyMetrics: Record<string, number | string>;
  downloadUrl?: string;
}
