const {DataTypes} = require ("sequelize");
const {sequelize} = require ("../database/database");

const Register = sequelize.define(
    "Users",
    {
        id:{
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey:true
        },

        username: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: false
        },

        email:{
            type: DataTypes.STRING,
            unique: true,
            allowNull: false

        },

        password:{
            type: DataTypes.STRING,
            allowNull: false
        },

             role: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'user', 
            validate: {
                isIn: [['user', 'trainer']] 
            }
        },

        isVerified: {
            type: DataTypes.BOOLEAN,
            defaultValue:false
        },

        verificationToken: {
            type:DataTypes.STRING,
            allowNull:true
        },

        verificationTokenExpires:{
            type: DataTypes.DATE,
            allowNull:true
        },

        // ── Additional Profile Fields ───────────────────────────────────────
        firstName: {
            type: DataTypes.STRING,
            allowNull: true
        },

        lastName: {
            type: DataTypes.STRING,
            allowNull: true
        },

        phone: {
            type: DataTypes.STRING,
            allowNull: true
        },

        address: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        dateOfBirth: {
            type: DataTypes.DATE,
            allowNull: true
        },

        // ── KYC Status ────────────────────────────────────────────────────
        kycStatus: {
            type: DataTypes.ENUM('pending', 'verified', 'rejected'),
            defaultValue: 'pending'
        },

        // ── Bank Account Details ───────────────────────────────────────────
        bankName: {
            type: DataTypes.STRING,
            allowNull: true
        },

        accountNumber: {
            type: DataTypes.STRING,
            allowNull: true
        },

        ifscCode: {
            type: DataTypes.STRING,
            allowNull: true
        }
    },
    {
        timestamps: true,
        tableName: "users"
    }
);

module.exports = Register;