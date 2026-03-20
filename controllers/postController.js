
const db = require("../data/db");
const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");
const dbConnection = require("../data/db");

function index(req, res) {

    const sqlQuery = "SELECT * FROM posts";

    dbConnection.query(sqlQuery, (error, rows) => {
        if (error) {

            return res.status(500).json({ error: "DB error", message: "errore recupero dati del DB" })
        }


        let risultato = rows;

        res.json(risultato);


    });

}

function show(req, res) {
    const id = Number(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ errore: "user error", messaggio: "id non valido" });
    }

    const entityQuery = "SELECT * FROM posts WHERE id = ?"

    const relationsQuery = `
	SELECT tags.label
    FROM post_tag
    JOIN tags
    ON tags.id = post_tag.tag_id
    WHERE post_id = ?
        `;

    const parametriQuery = [id];
    dbConnection.query(entityQuery, parametriQuery, (error, results) => {

        if (error) {
            console.error(error);
            return res.status(500).json({ error: "query error", message: "impossibile completare la richiesta" });
        }

        if (results.length === 0) {
            return res.status(404).json({ error: "not found", message: "impossibile trovare la risorsa richiesta" });
        }

        const post = results[0];
        console.log("post", post);

        dbConnection.query(relationsQuery, parametriQuery, (error, results) => {

            if (error) {
                return res.status(500).json({ error: "Query error", message: "impossibile processare la richiesta" });
            }

            post.tags = results.map(etichetta => etichetta.title);

            res.json(post);

        });

    });
}

function store(req, res) {

    const newPost = {

        id: lista[lista.length - 1].id + 1,
        titolo: req.body.titolo,
        contenuto: req.body.contenuto,
        tags: req.body.tags
    };

    lista.push(newPost);

    return res.status(201).json(newPost)

}

function update(req, res) {

    const id = Number(req.params.id);

    if (isNaN(id)) {

        return res.status(400).json({ errore: "user error", messaggio: "id non valido" })
    }

    const risultato = lista.find(post => post.id == id);

    if (!risultato) {
        return res.status(404).json({ errore: "non trovato", messaggio: "post non trovato" });
    }


    risultato.titolo = req.body.titolo;
    risultato.contenuto = req.body.contenuto;

    return res.json(risultato);

}

function modify(req, res) {

    const id = Number(req.params.id);

    if (isNaN(id)) {

        return res.status(400).json({ errore: "user error", messaggio: "id non valido" })
    }

    const risultato = lista.find(post => post.id == id);

    if (!risultato) {
        return res.status(404).json({ errore: "non trovato", messaggio: "post non trovato" });
    }

    if (req.body.titolo !== undefined) {
        risultato.titolo = req.body.titolo;
    }

    if (req.body.contenuto !== undefined) {
        risultato.contenuto = req.body.contenuto;
    }

    if (req.body.tags !== undefined) {
        risultato.tags = req.body.tags;
    }

    return res.json(risultato);

}

function destroy(req, res) {

    const id = Number(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ errore: "user error", messaggio: "id non valido" });
    }

    const sqlQuery = "DELETE FROM posts WHERE id = ?";
    const parametriQuery = [id];

    dbConnection.query(sqlQuery, parametriQuery, (error) => {
        if (error) {

            return res.status(500).json({ error: "DB error", message: "impossibile eliminare il post" });
        }

        return res.status(204).json({ error: null, messaggio: "non ci sono errori" });

    });




}

const controller = {

    index,
    show,
    store,
    update,
    modify,
    destroy
}

module.exports = controller;