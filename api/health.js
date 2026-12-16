export default (req, res) => res.status(200).json({ ok: true, live: !!process.env.CENTAUR_API_KEY });
