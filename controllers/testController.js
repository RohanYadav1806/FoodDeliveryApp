const testUserController = (req, res) => {
    try{
        res.status(200).send({
            success: true,
            message:  'test User data API',
        });
    }
    catch(error){
                console.log(`Error in testUserController API`, error)
    }

};

// Export
module.exports = {testUserController};