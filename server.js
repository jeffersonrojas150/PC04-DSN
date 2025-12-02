const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: 'tecsup-secret-lab',
    resave: false,
    saveUninitialized: true
}));

const sequelize = new Sequelize(
    process.env.DB_NAME || 'lab_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || 'root',
    {
        host: process.env.DB_HOST || 'db',
        dialect: 'mysql',
        logging: false
    }
);

const User = sequelize.define('User', {
    username: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    secret2fa: { type: DataTypes.STRING, allowNull: true },
    is2faEnabled: { type: DataTypes.BOOLEAN, defaultValue: false }
});


app.get('/', (req, res) => {
    res.render('index', { user: req.session.user });
});

app.get('/register', (req, res) => res.render('register'));

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const secret = speakeasy.generateSecret({ name: `LabCloud (${username})` });
        
        await User.create({
            username,
            password,
            secret2fa: secret.base32,
            is2faEnabled: true
        });

        qrcode.toDataURL(secret.otpauth_url, (err, data_url) => {
            res.render('show-qr', { qr: data_url, secret: secret.base32 });
        });
    } catch (error) {
        res.send(`Error al registrar: ${error.message}`);
    }
});

app.get('/login', (req, res) => res.render('login'));

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ where: { username, password } });
        
        if (user) {
            req.session.tempUser = user; 
            res.redirect('/2fa');
        } else {
            res.send('Usuario o contraseña incorrectos <a href="/login">Intentar de nuevo</a>');
        }
    } catch (e) {
        res.send("Error de conexión BD");
    }
});

app.get('/2fa', (req, res) => {
    if (!req.session.tempUser) return res.redirect('/login');
    res.render('2fa');
});

app.post('/2fa', async (req, res) => {
    if (!req.session.tempUser) return res.redirect('/login');
    
    const { token } = req.body;
    const user = req.session.tempUser;

    const verified = speakeasy.totp.verify({
        secret: user.secret2fa,
        encoding: 'base32',
        token: token,
        window: 1
    });

    if (verified) {
        req.session.user = user;
        req.session.tempUser = null;
        res.redirect('/');
    } else {
        res.send('Código incorrecto. <a href="/2fa">Intentar de nuevo</a>');
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});


const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log('Conexión a la BD establecida.');
        
        await sequelize.sync({ force: false });
        console.log('Tablas sincronizadas.');
        
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('La BD aún no está lista. Reintentando en 5 segundos...', error.message);
        setTimeout(startServer, 5000);
    }
};

startServer();