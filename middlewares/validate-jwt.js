const jwt = require('jsonwebtoken');

const validateJWT = (req, res, next)=>{
    //read token
    const token = req.header('x-token');
    if (!token) {
        return res.status(401).json({
            ok:false,
            msg:'There is no Token in the request'
        });
    }

    try {
        const {uid, orgId,role}=jwt.verify(token, process.env.JWT_KEY);
        req.uid = uid;
        req.orgId = orgId
        req.role = role;
        
        next();    
    } catch (error) {
        return res.status(401).json({
            ok:false,
            msg:'Invalid Token'
        })
    }
    // console.log(token);
    
}

module.exports ={
    validateJWT
}