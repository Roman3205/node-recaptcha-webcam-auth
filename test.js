const express = require('express');
const NodeWebcam = require('node-webcam');
const app = express();
require('dotenv').config()

app.listen(process.env.PORT, function () {
    console.log(
        `Server listens http://127.0.0.1:${process.env.PORT}`
    );
});
app.use(express.json())

app.get('/image', async (req, res) => {
    let opts = {
        width: 700,
        height: 500,
        quality: 100,
        frames: 60,
        delay: 0,
        saveShots: true,
        output: "jpeg",
        device: false,
        callbackReturn: "base64",
    }

    NodeWebcam.capture("test", opts, function (err, data) {
        // fs.writeFile('snapshot.jpg', data, 'base64', (err) => {
        //     if (err) throw err;
        //     console.log('Изображение успешно сохранено на диск!');
        // })
        const image = `<img src='${data}' />\n<a href='${data}' download="image.jpeg">click</a>`;
        res.send(image)
    })
})