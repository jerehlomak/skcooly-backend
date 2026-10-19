const express = require('express');
const router = express.Router();
const { addParent, getAllParents, getParent, updateParent, deleteParent, getMyChildrenAcademics, assignChildToParent } = require('../controllers/parent.controller');
const { authenticateUser, authorizePermissions, requireRolePermission } = require('../middleware/authentication');

const ADMIN_ROLES = ['ADMIN', 'SCHOOL_SUPER_ADMIN', 'SCHOOL_ADMIN'];
// Staff may manage parents when their custom role grants it (requireRolePermission is a no-op for
// users without a custom role). Data stays scoped to the user's own school/branch by schoolId.
const STAFF_ROLES = [...ADMIN_ROLES, 'TEACHER', 'BRANCH_STAFF'];

router.route('/all').get(authenticateUser, authorizePermissions(...STAFF_ROLES), requireRolePermission('parents.all'), getAllParents);
router.route('/add').post(authenticateUser, authorizePermissions(...STAFF_ROLES), requireRolePermission('parents.add'), addParent);
router.route('/my-children/academics').get(authenticateUser, authorizePermissions('PARENT'), getMyChildrenAcademics);

// Dedicated assign-child endpoint (can be called standalone or during edit)
router.post('/:id/assign-child', authenticateUser, authorizePermissions(...STAFF_ROLES), requireRolePermission('parents.all'), assignChildToParent);

router.route('/:id')
    .get(authenticateUser, authorizePermissions(...STAFF_ROLES), requireRolePermission('parents.all'), getParent)
    .patch(authenticateUser, authorizePermissions(...STAFF_ROLES), requireRolePermission('parents.all'), updateParent)
    .delete(authenticateUser, authorizePermissions(...ADMIN_ROLES), deleteParent);

module.exports = router;

