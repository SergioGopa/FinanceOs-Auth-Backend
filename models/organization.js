const {Schema, model} = require('mongoose');

const OrganizationSchema = Schema(
    {
        name:{
            type:String,
            required:true,
        },
        ownerUserId:{
            type:Schema.Types.ObjectId,
            ref:'User',
            required:true,
        },
    },
    {timestamps:true}
);

module.exports = model('Organization', OrganizationSchema)