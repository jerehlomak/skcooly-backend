const express = require('express');
const router = express.Router();
const {
  advancedUpdateReleaseStatus,
  getAdvancedReleaseStatus,
    getGradingScale,
    saveGradingScale,
    getStudentReportCard,
    getClassReportCards,
    saveComment,
    getAdminClassResults,
    getBroadsheet,
    computeClassResultsEndpoint,
    updateEntryStatus,
    getSubjectEntryStatus,
    updateReleaseStatus,
    getTraitConfigurations,
    saveTraitConfiguration,
    getTraitRatings,
    saveTraitRatings,
    generateReportCardPDF,
    getCumulativeBroadsheet,
    getTemplatePreview,
    saveResultTemplate,
    getResultTemplate,
  assignTemplateSection,
    getAllTemplates,
    createResultTemplate,
    updateResultTemplate,
    updateTemplateDefault,
    deleteResultTemplate,
    getCommentRules,
    saveCommentRule,
    updateCommentRule,
    deleteCommentRule,
    shareResultEndpoint,
    generatePrintToken,
    batchExportPDF,
    getBatchReportCards,
    validateResults,
    deleteTraitConfiguration,
    renameTraitConfiguration,
    getBatchIds
} = require('../controllers/result.controller');
const { getTraitRoster } = require('../controllers/traitRoster.controller');
const { authenticateUser, authorizePermissions, requirePermission } = require('../middleware/authentication');

// Grading scale
router.get('/grading-scale', authenticateUser, getGradingScale);
router.post('/grading-scale', authenticateUser, authorizePermissions('ADMIN'), saveGradingScale);

// Report card data
router.get('/report-card', authenticateUser, getStudentReportCard);
router.get('/batch-report-cards', authenticateUser, getBatchReportCards);
router.get('/report-card/pdf', authenticateUser, generateReportCardPDF);
router.get('/templates', authenticateUser, getAllTemplates);
router.get('/template-preview', authenticateUser, getTemplatePreview);
router.get('/template', authenticateUser, getResultTemplate);
router.post('/template', authenticateUser, authorizePermissions('ADMIN'), createResultTemplate);
router.put('/template/:id', authenticateUser, authorizePermissions('ADMIN'), updateResultTemplate);
router.patch('/template/:id/assign', authenticateUser, authorizePermissions('ADMIN'), assignTemplateSection);
router.patch('/template/:id/default', authenticateUser, authorizePermissions('ADMIN'), updateTemplateDefault);
router.delete('/template/:id', authenticateUser, authorizePermissions('ADMIN'), deleteResultTemplate);
router.get('/class-report', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), getClassReportCards);
router.get('/admin-class', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), getAdminClassResults);
router.get('/broadsheet', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), getBroadsheet);
router.get('/cumulative-broadsheet', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), getCumulativeBroadsheet);

// Comments (manual per-student)
router.post('/comment', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), saveComment);

// Comment Rules (auto-comment)
router.get('/comment-rules', authenticateUser, authorizePermissions('ADMIN'), getCommentRules);
router.post('/comment-rules', authenticateUser, authorizePermissions('ADMIN'), saveCommentRule);
router.put('/comment-rules/:id', authenticateUser, authorizePermissions('ADMIN'), updateCommentRule);
router.delete('/comment-rules/:id', authenticateUser, authorizePermissions('ADMIN'), deleteCommentRule);

// Sharing
router.post('/share', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), shareResultEndpoint);

// Phase 1 Core Infrastructure
router.get('/release-status', authenticateUser, authorizePermissions('ADMIN'), getAdvancedReleaseStatus);
router.post('/compute', authenticateUser, authorizePermissions('ADMIN'), computeClassResultsEndpoint);
router.post('/entry-status', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), updateEntryStatus);
router.get('/entry-status', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), getSubjectEntryStatus);
router.post('/release-status', authenticateUser, authorizePermissions('ADMIN'), updateReleaseStatus);
router.post('/release-status/advanced', authenticateUser, authorizePermissions('ADMIN'), advancedUpdateReleaseStatus);
router.get('/release-status/advanced', authenticateUser, authorizePermissions('ADMIN'), getAdvancedReleaseStatus);

// Trait Ratings
router.get('/traits/config', authenticateUser, getTraitConfigurations);
router.post('/traits/config', authenticateUser, authorizePermissions('ADMIN'), saveTraitConfiguration);
router.patch('/traits/config', authenticateUser, authorizePermissions('ADMIN'), renameTraitConfiguration);
router.delete('/traits/config', authenticateUser, authorizePermissions('ADMIN'), deleteTraitConfiguration);
router.get('/traits/roster', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), getTraitRoster);
router.get('/traits', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), getTraitRatings);
router.post('/traits', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), saveTraitRatings);

// Print & Export
router.get('/print/token', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), generatePrintToken);
router.get('/print/validate', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), validateResults);
router.post('/print/batch', authenticateUser, authorizePermissions('ADMIN', 'TEACHER'), batchExportPDF);
router.get('/print/batch-ids/:batchId', authenticateUser, getBatchIds);

module.exports = router;
