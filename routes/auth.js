/*
    path: api/login 
*/

const {Router } = require('express');
const { check } = require('express-validator');

const { register, signin, renewToken, login, me } = require('../controllers/auth');
const { validateFields } = require('../middlewares/validate-fields');
const { validateJWT } = require('../middlewares/validate-jwt');

const router = Router();

router.post('/register', [
    check('name','Name is mandatory').not().isEmpty(),
    check('email','Must be an email format').isEmail(),
    check('email','email is mandatory').not().isEmpty(),
    check('password','Password must be at least 6 characters long').isLength({min:6}),
    check('password','password is mandatory').not().isEmpty(),
    validateFields
    
] ,register);

router.post('/login', [
    check('email','Must be an email format').isEmail(),
    check('email','email is mandatory').not().isEmpty(),
    check('password','Password must be at least 6 characters long').isLength({min:6}),
    check('password','password is mandatory').not().isEmpty(),
    validateFields
    
] ,login);

router.get('/me',validateJWT,me);

module.exports = router;