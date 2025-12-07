const PDFDocument = require('pdfkit');
const Case = require('../models/Case');
const Officer = require('../models/Officer');
const Evidence = require('../models/Evidence');
const User = require('../models/User');
const statisticsService = require('./statisticsService');
const caseService = require('./caseService');
const path = require('path');
const fs = require('fs').promises;

// Generate comprehensive case report
const generateCaseReport = async (filters = {}) => {
  try {
    const cases = await caseService.getCases(filters);
    const stats = await statisticsService.getCaseStatistics();
    const crimeTypeStats = await statisticsService.getStatisticsByCrimeType();

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text('UGANDA POLICE FORCE', { align: 'center' });
      doc.fontSize(16).text('Criminal Case Tracking System', { align: 'center' });
      doc.fontSize(14).text('Case Report', { align: 'center' });
      doc.moveDown();

      // Report metadata
      doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'right' });
      doc.moveDown(2);

      // Summary Statistics
      doc.fontSize(14).text('Summary Statistics', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11);
      doc.text(`Total Cases: ${stats.totalCases || 0}`);
      doc.text(`Active Cases: ${stats.activeCases || 0}`);
      doc.text(`Under Investigation: ${stats.investigationCases || 0}`);
      doc.text(`On Trial: ${stats.trialCases || 0}`);
      doc.text(`On Remand: ${stats.remandCases || 0}`);
      doc.text(`Closed Cases: ${stats.closedCases || 0}`);
      doc.text(`On Police Bond: ${stats.policeCases || 0}`);
      doc.text(`On Court Bond: ${stats.courtCases || 0}`);
      doc.moveDown();

      // Crime Type Breakdown
      if (crimeTypeStats.length > 0) {
        doc.fontSize(14).text('Crime Type Breakdown', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(11);
        crimeTypeStats.forEach(stat => {
          doc.text(`${stat.crimeType}: ${stat.count} cases`);
        });
        doc.moveDown();
      }

      // Case Details
      if (cases.length > 0) {
        doc.fontSize(14).text('Case Details', { underline: true });
        doc.moveDown(0.5);

        cases.forEach((caseData, index) => {
          if (index > 0 && index % 3 === 0) {
            doc.addPage();
          }

          doc.fontSize(12).text(`Case ${index + 1}: ${caseData.caseId}`, { underline: true });
          doc.fontSize(10);
          doc.text(`Reference: ${caseData.referenceNumber}`);
          doc.text(`Suspect: ${caseData.suspectName} (${caseData.suspectAge} years, ${caseData.suspectGender})`);
          doc.text(`Crime Type: ${caseData.crimeType}`);
          doc.text(`Status: ${getStatusDisplayText(caseData.status)}`);
          doc.text(`Arresting Officer: ${caseData.arrestingOfficer}`);
          doc.text(`Date of Arrest: ${new Date(caseData.dateOfArrest).toLocaleDateString()}`);
          if (caseData.complainantName) {
            doc.text(`Complainant: ${caseData.complainantName}`);
          }
          if (caseData.courtName) {
            doc.text(`Court: ${caseData.courtName}`);
          }
          doc.moveDown(0.5);
        });
      } else {
        doc.fontSize(12).text('No cases found matching the criteria.', { align: 'center' });
      }

      // Footer
      doc.fontSize(8)
        .text('Uganda Police Force - Criminal Case Tracking System', { align: 'center' })
        .text('© 2025 All rights reserved', { align: 'center' });

      doc.end();
    });
  } catch (error) {
    throw new Error(`Error generating case report: ${error.message}`);
  }
};

// Generate crime statistics report
const generateCrimeStatisticsReport = async () => {
  try {
    const stats = await statisticsService.getCaseStatistics();
    const crimeTypeStats = await statisticsService.getStatisticsByCrimeType();
    const statusStats = await statisticsService.getStatisticsByStatus();

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text('UGANDA POLICE FORCE', { align: 'center' });
      doc.fontSize(16).text('Crime Statistics Report', { align: 'center' });
      doc.fontSize(14).text(new Date().toLocaleDateString(), { align: 'center' });
      doc.moveDown(2);

      // Overall Statistics
      doc.fontSize(16).text('Overall Statistics', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12);
      doc.text(`Total Cases: ${stats.totalCases || 0}`);
      doc.text(`Active Cases: ${stats.activeCases || 0}`);
      doc.text(`Under Investigation: ${stats.investigationCases || 0}`);
      doc.text(`On Trial: ${stats.trialCases || 0}`);
      doc.text(`On Remand: ${stats.remandCases || 0}`);
      doc.text(`Closed Cases: ${stats.closedCases || 0}`);
      doc.text(`On Police Bond: ${stats.policeCases || 0}`);
      doc.text(`On Court Bond: ${stats.courtCases || 0}`);
      doc.moveDown();

      // Crime Type Statistics
      if (crimeTypeStats.length > 0) {
        doc.fontSize(16).text('Crime Type Statistics', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(12);
        const totalCases = stats.totalCases || 1;
        crimeTypeStats.forEach(stat => {
          const percentage = ((stat.count / totalCases) * 100).toFixed(1);
          doc.text(`${stat.crimeType}: ${stat.count} cases (${percentage}%)`);
        });
        doc.moveDown();
      }

      // Status Statistics
      if (statusStats.length > 0) {
        doc.fontSize(16).text('Status Distribution', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(12);
        const totalCases = stats.totalCases || 1;
        statusStats.forEach(stat => {
          const percentage = ((stat.count / totalCases) * 100).toFixed(1);
          doc.text(`${getStatusDisplayText(stat.status)}: ${stat.count} cases (${percentage}%)`);
        });
      }

      // Footer
      doc.fontSize(8)
        .text('Uganda Police Force - Criminal Case Tracking System', { align: 'center' })
        .text('© 2025 All rights reserved', { align: 'center' });

      doc.end();
    });
  } catch (error) {
    throw new Error(`Error generating statistics report: ${error.message}`);
  }
};

// Generate monthly performance report
const generateMonthlyPerformanceReport = async (month, year) => {
  try {
    const targetMonth = month || new Date().getMonth() + 1;
    const targetYear = year || new Date().getFullYear();

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);

    const cases = await Case.find({
      dateCreated: { $gte: startDate, $lte: endDate },
    });

    const officers = await Officer.find({ isActive: true });

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text('UGANDA POLICE FORCE', { align: 'center' });
      doc.fontSize(16).text('Monthly Performance Report', { align: 'center' });
      doc.fontSize(14).text(`${getMonthName(targetMonth)} ${targetYear}`, { align: 'center' });
      doc.moveDown(2);

      // Monthly Summary
      doc.fontSize(16).text('Monthly Summary', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12);
      doc.text(`Total Cases in Month: ${cases.length}`);
      doc.text(`Active Officers: ${officers.length}`);
      doc.moveDown();

      // Cases by Status
      const statusCounts = {};
      cases.forEach(c => {
        statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
      });

      doc.fontSize(14).text('Cases by Status', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11);
      Object.keys(statusCounts).forEach(status => {
        doc.text(`${getStatusDisplayText(status)}: ${statusCounts[status]}`);
      });
      doc.moveDown();

      // Cases by Crime Type
      const crimeTypeCounts = {};
      cases.forEach(c => {
        crimeTypeCounts[c.crimeType] = (crimeTypeCounts[c.crimeType] || 0) + 1;
      });

      if (Object.keys(crimeTypeCounts).length > 0) {
        doc.fontSize(14).text('Cases by Crime Type', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(11);
        Object.keys(crimeTypeCounts).forEach(crimeType => {
          doc.text(`${crimeType}: ${crimeTypeCounts[crimeType]}`);
        });
        doc.moveDown();
      }

      // Footer
      doc.fontSize(8)
        .text('Uganda Police Force - Criminal Case Tracking System', { align: 'center' })
        .text('© 2025 All rights reserved', { align: 'center' });

      doc.end();
    });
  } catch (error) {
    throw new Error(`Error generating performance report: ${error.message}`);
  }
};

// Generate case analysis report
const generateCaseAnalysisReport = async (filters = {}) => {
  try {
    const cases = await caseService.getCases(filters);
    const stats = await statisticsService.getCaseStatistics();

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];

      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text('UGANDA POLICE FORCE', { align: 'center' });
      doc.fontSize(16).text('Case Analysis Report', { align: 'center' });
      doc.fontSize(14).text(new Date().toLocaleDateString(), { align: 'center' });
      doc.moveDown(2);

      // Analysis Summary
      doc.fontSize(16).text('Analysis Summary', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(12);
      doc.text(`Total Cases Analyzed: ${cases.length}`);
      const totalCases = stats.totalCases || 1;
      const activeCases = stats.activeCases || 0;
      const closedCases = stats.closedCases || 0;
      doc.text(`Active Cases: ${activeCases} (${((activeCases / totalCases) * 100).toFixed(1)}%)`);
      doc.text(`Closed Cases: ${closedCases} (${((closedCases / totalCases) * 100).toFixed(1)}%)`);
      doc.text(`Resolution Rate: ${((closedCases / totalCases) * 100).toFixed(1)}%`);
      doc.moveDown();

      // Detailed Analysis
      if (cases.length > 0) {
        doc.fontSize(16).text('Case Analysis', { underline: true });
        doc.moveDown(0.5);

        cases.slice(0, 20).forEach((caseData, index) => {
          if (index > 0 && index % 4 === 0) {
            doc.addPage();
          }

          doc.fontSize(11).text(`${index + 1}. ${caseData.caseId}`, { underline: true });
          doc.fontSize(10);
          doc.text(`   Status: ${getStatusDisplayText(caseData.status)}`);
          doc.text(`   Crime: ${caseData.crimeType}`);
          doc.text(`   Suspect: ${caseData.suspectName}`);
          doc.text(`   Date: ${new Date(caseData.dateCreated).toLocaleDateString()}`);
          doc.moveDown(0.3);
        });

        if (cases.length > 20) {
          doc.moveDown();
          doc.fontSize(10).text(`... and ${cases.length - 20} more cases`, { italic: true });
        }
      }

      // Footer
      doc.fontSize(8)
        .text('Uganda Police Force - Criminal Case Tracking System', { align: 'center' })
        .text('© 2025 All rights reserved', { align: 'center' });

      doc.end();
    });
  } catch (error) {
    throw new Error(`Error generating case analysis report: ${error.message}`);
  }
};

// Helper functions
function getStatusDisplayText(status) {
  const statusMap = {
    'active': 'Active Case',
    'investigation': 'Under Investigation',
    'trial': 'On Trial',
    'remand': 'On Remand',
    'closed': 'Closed',
    'police-bond': 'On Police Bond',
    'court-bond': 'On Court Bond',
  };
  return statusMap[status] || status;
}

function getMonthName(month) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[month - 1] || 'Unknown';
}

module.exports = {
  generateCaseReport,
  generateCrimeStatisticsReport,
  generateMonthlyPerformanceReport,
  generateCaseAnalysisReport,
};

