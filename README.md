# BUT-node-node2shell
Atelier CI/CD


```bash
docker build -t node2shell .
docker run -d --name node2shell -p 18100:8080 node2shell
curl localhost:18100/version
docker run --rm -v "$PWD:/b" -w /b node2shell npm test   # tests avec le runtime de l'image
```