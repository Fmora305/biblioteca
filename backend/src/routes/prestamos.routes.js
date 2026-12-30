const { Router } = require('express');
const ctrl = require('../controllers/prestamos.controller');
const router = Router();

router.get('/', ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.create);
router.patch('/:id/devolver', ctrl.devolver);
router.delete('/:id', ctrl.remove);

module.exports = router;