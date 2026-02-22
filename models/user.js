const db = require('../util/database');

module.exports = class User {
  constructor({
    username,
    passwordHash,
    firstName,
    lastName,
    email,
    phone,
    gender,
    birthDate,
    address,
    idLast4,
  }) {
    this.username = username;
    this.passwordHash = passwordHash;
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
    this.phone = phone;
    this.gender = gender;
    this.birthDate = birthDate;
    this.address = address;
    this.idLast4 = idLast4;
  }

  save() {
    return db.execute(
      `INSERT INTO Users
      (username, password_hash, first_name, last_name, email, phone, gender, birth_date, address, id_last4)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        this.username,
        this.passwordHash,
        this.firstName,
        this.lastName,
        this.email,
        this.phone,
        this.gender,
        this.birthDate,
        this.address,
        this.idLast4,
      ]
    );
  }

  static findByUsername(username) {
    return db.execute('SELECT * FROM Users WHERE username = ? LIMIT 1', [username]);
  }

  static findByEmail(email) {
    return db.execute('SELECT * FROM Users WHERE email = ? LIMIT 1', [email]);
  }

  static findById(id) {
    return db.execute('SELECT * FROM Users WHERE id = ? LIMIT 1', [id]);
  }
};
