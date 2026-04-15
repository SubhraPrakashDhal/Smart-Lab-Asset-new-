import jwt from "jsonwebtoken";

const protect = (req, res, next) => {
  try {
    let token;

    // token header ru asiba
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized" });
    }

    // verify token
    const decoded = jwt.verify(token, "secretkey");

    req.user = decoded;

    next(); // next function ku ja
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

export default protect;