const express = require('express');
const controller = require('../controllers/apiController');

const router = express.Router();
router.post('/auth/login', controller.login);
router.post('/auth/logout', controller.logout);
router.get('/health', controller.health);
router.get('/health/db', controller.healthDb);
router.get('/dashboard', controller.route('dashboard'));
router.get('/branches', controller.route('branches'));
router.get('/products', controller.route('products'));
router.get('/employees', controller.route('employees'));
router.get('/customers', controller.route('customers'));
router.get('/invoices', controller.route('invoices'));
router.post('/invoices/:id/cancel', controller.cancelInvoice);
router.get('/ingredients', controller.route('ingredients'));
router.get('/recipes', controller.route('recipes'));
router.get('/reports/:type?', controller.route('reports'));
router.get('/system/users', controller.systemUsers);
router.put('/products/:id', controller.saveProduct);
router.post('/products', controller.saveProduct);
router.delete('/products/:id', controller.deleteProduct);
router.put('/ingredients/:id', controller.saveIngredient);
router.post('/ingredients', controller.saveIngredient);
router.delete('/ingredients/:id', controller.deleteIngredient);

module.exports = router;
