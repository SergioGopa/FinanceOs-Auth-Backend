const { response } = require("express");
const bcrypt = require('bcryptjs');

const User = require('../models/user');
const { generateJWT } = require("../helpers/jwt");
const Organization = require('../models/organization');
const OrganizationMember = require('../models/organizationMember');
const organization = require("../models/organization");

const register = async (req, res)=>{
    const {name, email, password} = req.body;

    try {
        //1. Check if user already exists
        let user = await User.findOne({email});
        if (user) {
            return res.status(400).json({
                ok:false,
                msg:'User already exists',
            });
        }

        //2. Create user
        user = new User(req.body);

        const salt = bcrypt.genSaltSync();
        user.password = bcrypt.hashSync(password,salt);

        await user.save();

        //3. Create organization (Auto-created)
        const organization = await Organization.create({
            name:`${name}'s Workspace`,
            ownerUserId:user._id,
        });

        //4. Link user as OWNER
        await OrganizationMember.create({
            userId:user._id,
            organizationId:organization._id,
            role:'owner',
        });

        //5. Generate JWT with org context
        const token = await generateJWT(
            user.id,
            organization.id,
            'owner'
        );

        res.json({
            ok:true,
            user:{
                uid:user.id,
                name:user.name,
                email:user.email,
            },
            organization:{
                id:organization.id,
                name:organization.name,
            },
            token,
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            ok:false,
            msg:'Unexpected error',
        })
    }
}
// const createUser = async (req, res = response)=>{
//     const {email,password} = req.body;

//     try {
//         const existEmail = await User.findOne({email:email});

//         if (existEmail) {
//             return res.status(400).json({
//                 ok:false,
//                 msg:'Email is already registered'
//             });
//         }
//         const user = new User(req.body);

//         //encrypt password
//         const salt = bcrypt.genSaltSync();
//         user.password = bcrypt.hashSync(password, salt);

//         await user.save();

//         //Generate JWT
//         const token = await generateJWT(user.id, user.role);

//         res.json({
//             ok:true,
//             user,
//             token
//         });
//     } catch (error) {
//         console.log(error);
//         res.status(500).json({
//             ok:false,
//             msg:'Talk to the admin'
//         })
//     }
    
// }

const login = async (req, res) =>{
    const {email, password}=req.body;

    try {
        //1. Find user by email
        const user = await User.findOne({email});
        if (!user) {
            return res.status(400).json({
                ok:false,
                msg:'Invalid credentials',
            });
        }

        //2. Validate password
        const validPassword = bcrypt.compareSync(password, user.password);
        if (!validPassword) {
            return res.status(400).json({
                ok:false,
                msg:'Invalid credentials',
            });
        }

        //3. Find organization membership
        const membership = await OrganizationMember.findOne({
            userId:user._id,
        });

        if (!membership) {
            return res.status(403).json({
                ok:false,
                msg:'User does not belong to any organization',
            });
        }

        //4. Generate scoped JWT
        const token = await generateJWT(
            user.id,
            membership.organizationId,
            membership.role
        );

        //5. Respond
        res.json({
            ok:true,
            user:{
                uid:user.id,
                name:user.name,
                email:user.email,
            },
            organization:{
                id:membership.organizationId
            },
            token
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            ok:false,
            msg:'Unexpected error'
        })
    }
}
const signin = async (req, res = response)=>{
    const {email,password} = req.body;

    try {
        const userDB = await User.findOne({email:email});

        if (!userDB) {
            return res.status(404).json({
                ok:false,
                msg:'Email not found'
            });
        }

        //validate password
        const validPassword = bcrypt.compareSync(password, userDB.password);
        if (!validPassword) {
            return res.status(400).json({
                ok:false,
                msg:'Password is not valid'
            });
        }

        //Generate JWT
        const token = await generateJWT(userDB.id, userDB.role);

        
        res.json({
            ok:true,
            user:userDB,
            token
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok:false,
            msg:'Talk to the admin'
        })
    }
    
}

const me = async (req, res)=>{
    try {
        const {uid, orgId, role} = req;

        //1. Load user
        const user = await User.findById(uid).select('-password');
        if (!user) {
            return res.status(404).json({
                ok:false,
                msg:'User not found',
            });
        }

        //2. Load Organization
        const organization = await Organization.findById(orgId);
        if (!organization) {
            return res.status(404).json({
                ok:false,
                msg:'Organization not found',
            });
        }

        //3. Respond
        res.json({
            ok:true,
            user:{
                uid:user.id,
                name:user.name,
                email:user.email,
                role,
            },
            organization:{
                id:organization.id,
                name:organization.name,
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            ok:false,
            msg:'Unexpected error',
        });
    }
}

const renewToken = async(req, res =response)=>{
    const uid = req.uid;

    try {
        //get user from DB,
        const user = await User.findById(uid);

        if (!user) {
            return res.status(404).json({
                ok:false,
                msg: 'User not found'
            });
        }

        //generate new JWT
        const token = await generateJWT(uid, user.role);

        res.json({
        ok:true,
        user,
        token
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            ok:false,
            msg:'Talk to the admin'
        });
    };
}

module.exports = {
    register,
    signin,
    login,
    me,
    renewToken
}