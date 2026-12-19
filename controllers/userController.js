// get user info
    const getUserController = async (req, res) =>{
        res.status(200).send({
            success: true,
            message: "User Info Fetched Successfully",
    });}
    module.exports = { getUserController };