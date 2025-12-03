import jsPDF from 'jspdf';
import type { CalculatorInputs, CalculatorOutputs } from '@/types/calculator';

interface ReportData {
  clientName: string;
  industry: string;
  generatedDate: string;
  inputs: CalculatorInputs;
  outputs: CalculatorOutputs;
  benchmarks?: {
    avg_cpm: number;
    avg_cpc: number;
    avg_ctr: number;
    avg_cpa: number;
    avg_conversion_rate: number;
  };
}

export function generatePDFReport(data: ReportData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let y = 20;

  // Helper functions
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(Math.round(value));
  };

  const addTitle = (text: string, size: number = 16) => {
    doc.setFontSize(size);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(31, 41, 55);
    doc.text(text, margin, y);
    y += size * 0.5 + 4;
  };

  const addSubtitle = (text: string) => {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(107, 114, 128);
    doc.text(text, margin, y);
    y += 8;
  };

  const addSectionHeader = (text: string) => {
    y += 8;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(31, 41, 55);
    doc.text(text, margin, y);
    y += 10;

    // Add underline
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, y - 4, pageWidth - margin, y - 4);
  };

  const addKeyValue = (label: string, value: string, highlight: boolean = false) => {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(107, 114, 128);
    doc.text(label, margin, y);

    doc.setFont('helvetica', highlight ? 'bold' : 'normal');
    if (highlight) {
      doc.setTextColor(79, 70, 229);
    } else {
      doc.setTextColor(31, 41, 55);
    }
    doc.text(value, pageWidth - margin - doc.getTextWidth(value), y);
    y += 7;
  };

  const addBox = (title: string, value: string, x: number, boxY: number, width: number = 50) => {
    // Box background
    doc.setFillColor(249, 250, 251);
    doc.roundedRect(x, boxY, width, 30, 3, 3, 'F');

    // Title
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(107, 114, 128);
    doc.text(title, x + 5, boxY + 10);

    // Value
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(31, 41, 55);
    doc.text(value, x + 5, boxY + 22);
  };

  // ====== HEADER ======
  // Logo area (placeholder)
  doc.setFillColor(79, 70, 229);
  doc.roundedRect(margin, y, 40, 12, 2, 2, 'F');
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('FB BUDGET', margin + 4, y + 8);

  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(31, 41, 55);
  doc.text('Campaign Budget Report', margin + 50, y + 5);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 114, 128);
  doc.text(data.generatedDate, margin + 50, y + 12);

  y += 25;

  // Client info bar
  doc.setFillColor(249, 250, 251);
  doc.roundedRect(margin, y, pageWidth - 2 * margin, 20, 3, 3, 'F');

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(31, 41, 55);
  doc.text(data.clientName || 'Campaign Analysis', margin + 10, y + 13);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 114, 128);
  const industryText = `${data.industry} | ${data.inputs.objective.charAt(0).toUpperCase() + data.inputs.objective.slice(1)} Campaign`;
  doc.text(industryText, pageWidth - margin - doc.getTextWidth(industryText) - 10, y + 13);

  y += 30;

  // ====== RECOMMENDED BUDGET ======
  addSectionHeader('📊 Recommended Budget');

  const boxY = y;
  addBox('Daily Budget', formatCurrency(data.outputs.recommendedDailyBudget), margin, boxY, 55);
  addBox('Monthly Budget', formatCurrency(data.outputs.recommendedMonthlyBudget), margin + 60, boxY, 55);
  addBox('Confidence', `${data.outputs.confidenceScore}%`, margin + 120, boxY, 45);

  y = boxY + 40;

  // ====== BUDGET SCENARIOS ======
  addSectionHeader('💰 Budget Scenarios');

  // Table header
  doc.setFillColor(249, 250, 251);
  doc.rect(margin, y, pageWidth - 2 * margin, 10, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(107, 114, 128);
  doc.text('Scenario', margin + 5, y + 7);
  doc.text('Daily', margin + 50, y + 7);
  doc.text('Monthly', margin + 85, y + 7);
  doc.text('Est. Conversions', margin + 125, y + 7);

  y += 12;

  const scenarios = [
    { name: 'Conservative', ...data.outputs.budgetRange.conservative, conversions: data.outputs.projectedConversions * 0.8 },
    { name: 'Moderate (Recommended)', ...data.outputs.budgetRange.moderate, conversions: data.outputs.projectedConversions },
    { name: 'Aggressive', ...data.outputs.budgetRange.aggressive, conversions: data.outputs.projectedConversions * 1.2 },
  ];

  scenarios.forEach((scenario, i) => {
    if (i === 1) {
      doc.setFillColor(238, 242, 255);
      doc.rect(margin, y - 4, pageWidth - 2 * margin, 10, 'F');
    }

    doc.setFontSize(10);
    doc.setFont('helvetica', i === 1 ? 'bold' : 'normal');
    doc.setTextColor(31, 41, 55);
    doc.text(scenario.name, margin + 5, y + 3);
    doc.text(formatCurrency(scenario.daily), margin + 50, y + 3);
    doc.text(formatCurrency(scenario.monthly), margin + 85, y + 3);
    doc.text(formatNumber(scenario.conversions), margin + 125, y + 3);
    y += 10;
  });

  y += 10;

  // ====== PROJECTED PERFORMANCE ======
  addSectionHeader('📈 Projected Performance');

  addKeyValue('Projected Impressions', formatNumber(data.outputs.projectedImpressions) + '/month');
  addKeyValue('Projected Clicks', formatNumber(data.outputs.projectedClicks) + '/month');
  addKeyValue('Projected Conversions', formatNumber(data.outputs.projectedConversions) + '/month', true);
  addKeyValue('Expected CPA', formatCurrency(data.outputs.projectedCPA));
  if (data.outputs.projectedROAS) {
    addKeyValue('Expected ROAS', data.outputs.projectedROAS.toFixed(2) + 'x');
  }

  y += 5;

  // ====== METRICS USED ======
  addSectionHeader('⚙️ Metrics Used');

  addKeyValue('Effective CPM', formatCurrency(data.outputs.effectiveCPM));
  addKeyValue('Effective CTR', formatPercent(data.outputs.effectiveCTR));
  addKeyValue('Effective Conversion Rate', formatPercent(data.outputs.effectiveConversionRate));

  // ====== BENCHMARKS (if available) ======
  if (data.benchmarks) {
    y += 5;
    addSectionHeader('📊 Industry Benchmarks (' + data.industry + ')');

    addKeyValue('Industry Avg CPM', formatCurrency(data.benchmarks.avg_cpm));
    addKeyValue('Industry Avg CPA', formatCurrency(data.benchmarks.avg_cpa));
    addKeyValue('Industry Avg CTR', formatPercent(data.benchmarks.avg_ctr));
    addKeyValue('Industry Avg Conv. Rate', formatPercent(data.benchmarks.avg_conversion_rate));
  }

  // ====== WARNINGS ======
  if (data.outputs.warnings.length > 0) {
    y += 5;
    addSectionHeader('⚠️ Warnings');

    doc.setFillColor(254, 243, 199);
    doc.roundedRect(margin, y, pageWidth - 2 * margin, 8 + data.outputs.warnings.length * 6, 3, 3, 'F');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(146, 64, 14);

    data.outputs.warnings.forEach((warning, i) => {
      doc.text('• ' + warning, margin + 5, y + 6 + i * 6);
    });

    y += 12 + data.outputs.warnings.length * 6;
  }

  // ====== ASSUMPTIONS ======
  if (data.outputs.assumptions.length > 0) {
    y += 5;
    addSectionHeader('📋 Assumptions');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(107, 114, 128);

    data.outputs.assumptions.forEach((assumption, i) => {
      doc.text('• ' + assumption, margin, y + i * 5);
    });
  }

  // ====== FOOTER ======
  const footerY = doc.internal.pageSize.getHeight() - 15;
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(156, 163, 175);
  doc.text('Generated by FB Campaign Budget Calculator', margin, footerY);
  doc.text('This is a projection based on historical data and industry benchmarks.', margin, footerY + 4);

  // Save the PDF
  const filename = `budget-report-${data.clientName?.toLowerCase().replace(/\s+/g, '-') || 'campaign'}-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
}
