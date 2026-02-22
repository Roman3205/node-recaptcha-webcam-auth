// let fs = require('fs')
// let path = require('path')

// fs.readFileSync('./index.js')
// let httpStatus = require('http-status-codes')

// let readFile = async (path) => {
//     return new Promise((resolve, reject) => fs.readFile(path, {encoding: 'utf-8'}, (error, data) => {
//         if(error) {
//             return reject(error)
//         }

//         resolve(data)
//     }))
// }

// console.log(httpStatus.NOT_FOUND);
// // readFile('./index.js').then(data => console.log(data))
// console.log(process.platform);
// let os = require('os')
// console.log(os.platform(), os.arch());
const express = require('express'),
    app = express(),
    cookieParser = require('cookie-parser'),
    session = require('express-session');
flash = require('connect-flash');
require('dotenv').config()

const host = '127.0.0.1';
const port = process.env.MAIN_PORT;

app.use(cookieParser('secret key'));
app.use(flash());
app.use(express.json())
let cors = require('cors')
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))

let mongoose = require('mongoose');
const passport = require('passport');
let User = require('./userSchema')

let bucket
// let str
let start = async () => {
    try {
        const mongodb = require('mongodb')
        let MongoClient = mongodb.MongoClient
        let GridFSBucket = mongodb.GridFSBucket
        // let client = await MongoClient.connect(process.env.DB_URL)
        // const db = client.db()
        // bucket = new GridFSBucket(db)
        await mongoose.connect(process.env.DB_URL)
        bucket = new GridFSBucket(mongoose.connection.db)

        app.listen(port, () => {
            console.log(`http://localhost:${port}`)
        })
    } catch (error) {
        console.log(error);
    }
}
start()
console.log(1);
let mongodbSession = require('connect-mongodb-session')(session)
let store = new mongodbSession({
    uri: process.env.DB_URL,
    collection: 'mySessions',
    expires: 1000 * 3600 * 24 * 3
})
app.use(
    session({
        secret: 'you secret key',
        saveUninitialized: false,
        resave: false,
        store: store,
        name: 'sessionId',
        cookie: {
            secure: false,
            maxAge: 1000 * 3600 * 24 * 3,
            httpOnly: true
        }
    })
);

let middleware = function (req, res, next) {
    if (req.session.user && req.session.user.id) {
        // идет проверка на существование пользователя в бд с таким же ид
        next()
    } else {
        return res.send('fail')
    }
}


let compression = require('compression')
app.use(compression())



app.get('/ok', async (req, res) => {
    // req.session.isAuth = true
    res.setHeader('Set-Cookie', 'type=test')

    res.set('Set-Cookie', 'hahaha=hah')
    res.sendStatus(200);
})

app.post('/register', async (req, res) => {
    const { username, mail, password } = req.body

    let user = await User.create({
        name: username, mail: mail, password: password
    })

    res.sendStatus(200)
})

app.get('/test', middleware, (req, res) => {
    console.log('Flash: ', req.flash('message'));
    res.send('logged')
})

app.post('/login', async (req, res) => {
    req.session.isAuth = true
    req.flash('message', { from: 'Me', to: 'You' })
    // req.session.save((err) => console.log(err))
    res.sendStatus(200)
})
process.env.NODE_ENV = 'production'
app.post('/logout', async (req, res) => {
    req.session.destroy((err) => console.log(err))
    res.clearCookie('sessionId')
    res.sendStatus(200)
})




app.get('/auth/data', (req, res) => {
    res.send('<a href="/auth/google">click</a>')
})




require('./auth')
app.use(passport.initialize())
app.use(passport.session())

let isLoggedIn = (req, res, next) => {
    req.user ? next() : res.sendStatus(401)
}

app.get('/auth/google', passport.authenticate('google', { scope: ['email', 'profile'] }))
app.get('/google/callback', passport.authenticate('google', { successRedirect: '/protected', failureRedirect: '/auth/failure' }))
app.get('/auth/failure', (req, res) => {
    res.send('something went wrong')
})
app.get('/protected', isLoggedIn, (req, res) => {
    res.send(`hello, ${req.user.displayName}`)
})
app.get('/success', isLoggedIn, (req, res) => {
    res.send(`sup, ${req.user.displayName}`)
})
app.get('/google/logout', (req, res) => {
    req.session.destroy()
    res.sendStatus(200)
})



let crypt = require('crypto')
let alg = 'aes-256-cbc'
let key = 'secret-key-secret-key-secret-key'
let iv = crypt.randomBytes(16)

let cipher = crypt.createCipheriv(alg, key, iv)
let encrypt = cipher.update('hello', 'utf-8', 'hex')
encrypt += cipher.final('hex')
console.log(encrypt);

let decipher = crypt.createDecipheriv(alg, key, iv)
let decrypt = decipher.update(encrypt, 'hex', 'utf-8')
decrypt += decipher.final('utf-8')
console.log(decrypt);




app.post('/captcha/check', async (req, res) => {
    const { captcha } = req.body

    let captchaVerify = await fetch(
        `https://www.google.com/recaptcha/api/siteverify?secret=${process.env.SECRET_CAPTCHA}&response=${captcha}`, {
        method: 'POST'
    }).then((res) => res.json())
        .then((data) => console.log(data))
        .catch((err) => {
            console.log("error occured", err)
        })
    res.sendStatus(200)
})


app.disable('x-powered-by')


let speakeasy = require('speakeasy')
let qrcode = require('qrcode')

let secret = () => {
    return speakeasy.generateSecret({
        secret: 'secret-key'
    })
}

app.get('/qrcode', (req, res) => {
    qrcode.toDataURL(secret.otpauth_url, async (err, data) => {
        if (err) return
        let user = await User.updateOne({ displayName: 'roman' }, { $set: { qrcode: data, qrcodeAscii: secret.ascii } })
        res.send('done')
    })
})

app.get('/qrcode/get', async (req, res) => {
    let user = await User.findOne({ displayName: 'roman' })
    res.send(`<img src="${user.qrcode}" />`)
})

let check = speakeasy.totp.verify({
    secret: 'ETs!nfX9c#PPk?r^C6n90D!rhs./v1ty',
    encoding: 'ascii',
    token: '815478'
})
console.log(check); // true or false

// let fs = require('fs').promises // для await async без callback
let fs = require('fs')
const formidable = require('express-formidable');
app.use(formidable())
app.get('/image/send', (req, res) => {
    res.send(`<form action="/image/save" method="post" enctype="multipart/form-data">
    <input type="file" name="file" />
    <button type="submit">Upload File</button>
</form>`)
})

app.post('/image/save', async (req, res) => {
    let file = req.files.file
    let filePath = file.path
    console.log(file.size);

    // прочитать через fs и сохранить
    let avatarData = fs.readFileSync(filePath)

    console.log(avatarData.length); // Length in bytes
    let mb = avatarData.length / 1024 / 1024;
    console.log(mb);
    if (mb > 4) {
        return res.send('много памяти занимает')
    }
    if (mb > 15) {
        return res.send('максималка')
    }
    const userData = {
        lastName: 'roman',
        avatar: avatarData
    }

    const user = new User(userData)
    await user.save()
    res.sendStatus(200)
})

app.get('/image/get', async (req, res) => {
    let user = await User.findOne({ lastName: 'roman' })
    res.send(`<img src="data:image/image/png;base64,${user.avatar.toString('base64')}" width="200" />\n
    <a href="data:image/png;base64,${user.avatar.toString('base64')}" download="avatar.png">
        Скачать изображение
    </a>`)
    // скачивание картинки
    // let type = user.avatar.toString('base64').charAt(0)
    // let imgExtension
    // if(type == 'i') {
    //     imgExtension = 'png'
    // } else if(type == '/') {
    //     imgExtension = 'jpg'
    // } else if(type == 'R') {
    //     imgExtension = 'gif'
    // } else if(type== 'U') {
    //     imgExtension = 'webp'
    // }
    // res.setHeader(`Content-disposition`, `attachment; filename=avatar.${imgExtension}`);
    // res.setHeader(`Content-type`, `image/${imgExtension}`);
    // res.send(user.avatar)
})






app.get('/gridfs/send', (req, res) => {
    res.send(`<form action="/gridfs/save" method="post" enctype="multipart/form-data">
    <input type="file" name="file" />
    <button type="submit">Upload File</button>
</form>`)
})

app.post('/gridfs/save', async (req, res) => {
    try {
        let file = req.files.file
        let filePath = file.path
        const fileStream = fs.createReadStream(filePath);
        const uploadStream = bucket.openUploadStream(filePath, {
            chunkSizeBytes: 1024 * 1024, // 1 MB chunks
            metadata: {
                name: file.name,
                size: file.size,
                type: file.type,
            },
        })

        fileStream.pipe(uploadStream)

        uploadStream.on('finish', () => {
            console.log('File uploaded successfully');
        });

        res.sendStatus(200)
    } catch (err) {
        console.log(err)
    }
})

app.get('/gridfs/get', async (req, res) => {
    let files = await bucket.find({ 'metadata.name': { $eq: req.query.name } }).limit(1).toArray() // есть сортировка по uploadDate
    let fileStream = bucket.openDownloadStreamByName(files[0].filename)
    // скачивание
    // res.setHeader('Content-disposition', 'attachment; filename=' + files[0].metadata.name);
    // res.setHeader('Content-type', 'image/jpg')

    fileStream.pipe(res)
    res.status(200)
})

app.get('/gridfs', async (req, res) => {
    res.send(`<img src="http://localhost:${port}/gridfs/get?name=blue_sky_513475.jpg" width="300" />`)
})