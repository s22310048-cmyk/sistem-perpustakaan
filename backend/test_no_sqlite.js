const express = require('express');
const app = express();
app.get('/', (req, res) => res.json({status: 'ok'}));
app.listen(3001, () => {
    require('fs').writeFileSync('server_up.txt', 'Server is up on 3001');
});
