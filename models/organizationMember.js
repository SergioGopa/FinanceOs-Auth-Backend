const {Schema, model} = require('mongoose');

const OrganizationMemberSchema = Schema(
    {
        userId:{
            type:Schema.Types.ObjectId,
            ref:'User',
            required:true,
        },
        organizationId:{
            type:Schema.Types.ObjectId,
            ref:'Organization',
            required:true,
        },
        role:{
            type:String,
            enum:['owner','member'],
            default:'member',
        }
    },
    {
        timestamps:true
    }
);

module.exports = model('OrganizationMember',OrganizationMemberSchema);