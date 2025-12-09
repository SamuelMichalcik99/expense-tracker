const jwt = require('jsonwebtoken');
const authMiddleware = require('./auth');

describe('auth middleware', () => {
  const makeRes = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
  };

  it('vráti 401, ak chýba Authorization header', () => {
    const req = { headers: {} };
    const res = makeRes();
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Missing token (Authorization header)',
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('nastaví req.user pri platnom tokene a zavolá next()', () => {
    // JWT_SECRET nastavíme v jest.setup.js
    const payload = { userId: 123 };
    const token = jwt.sign(payload, process.env.JWT_SECRET);

    const req = {
      headers: {
        authorization: `Bearer ${token}`,
      },
    };
    const res = makeRes();
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(req.user).toMatchObject(payload);
    expect(next).toHaveBeenCalled();
  });

  it('vráti 401 pri neplatnom tokene', () => {
    const req = {
      headers: {
        authorization: 'Bearer toto-je-zly-token',
      },
    };
    const res = makeRes();
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Invalid token',
    });
    expect(next).not.toHaveBeenCalled();
  });
});
