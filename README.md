# CCI Azerbaijan Secret Santa

Şirkətdaxili Secret Santa. Sayt: GitHub Pages (`docs/`), baza: Firebase (`cci-santa`).

- `docs/admin.html` — təşkilatçı: adlar → püşk → istifadəçi adı + birdəfəlik kod.
- `docs/index.html#<event>` — iştirakçı: ilk giriş (kod → öz şifrəsi), sonra şifrə ilə giriş, cüt + wishlist.
- Adlar, cütlər və wishlistlər bazada şifrəlidir; açar yalnız hər kəsin öz şifrəsindən çıxır.
- `firestore.rules` — Firestore qaydaları. `npm test` — testlər. `npm run build` — Firebase paketi.
