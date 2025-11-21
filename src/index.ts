import express from 'express';
import {execute} from "./execute";

const app = express();

app.get('/run', (req: express.Request, res: express.Response) => {
    execute();
    res.status(200).send("OK");
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`)
});
