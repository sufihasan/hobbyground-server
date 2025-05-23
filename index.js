require('dotenv').config();
const express = require('express');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;


//middle ware
app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.bwnojnb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        // await client.connect();

        const groupsCollection = client.db('groupDB').collection('groups');

        //--------------------------
        //----api create start------
        //--------------------------

        // get all group api from db  
        app.get('/groups', async (req, res) => {
            const result = await groupsCollection.find().toArray();
            res.send(result);
        })

        // get one group by id from db
        app.get('/groups/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) }
            const result = await groupsCollection.findOne(query);
            res.send(result);
        })

        //get lest 6 group from db
        app.get('/groupsH/latest', async (req, res) => {
            const today = new Date().toISOString().split('T')[0];
            const result = await groupsCollection.find({ startDate: { $gte: today } }).sort({ startDate: 1 }).limit(6).toArray();
            res.send(result);
        })

        //make api for  insert group to db
        app.post('/groups', async (req, res) => {
            const newGroup = req.body;
            const result = await groupsCollection.insertOne(newGroup);
            res.send(result);

        })

        // make api for update my group form db by id
        app.put('/groups/:id', async (req, res) => {
            const id = req.params.id;
            const filter = { _id: new ObjectId(id) };
            const options = { upsert: true };

            const updatedGroup = req.body;
            const updateDoc = {
                $set: updatedGroup
            }

            const result = await groupsCollection.updateOne(filter, updateDoc, options);
            res.send(result);


        })


        //make api for delete one group from db by id
        app.delete('/groups/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };

            const result = await groupsCollection.deleteOne(query);
            res.send(result);

        })


        //--------------------------
        //----api create end--------
        //--------------------------

        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        // console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);



app.get('/', (req, res) => {
    res.send('assign10 bEle server is running good dd')
})

app.listen(port, () => {
    console.log(`assign10 bEle listening on port ${port}`)
})