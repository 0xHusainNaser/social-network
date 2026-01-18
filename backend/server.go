package main

import (
	"html/template"
	"log"
	"net/http"
)

var TmpHome *template.Template

func main() {
	// db := sqlite.InitDB()
	// defer db.Close()

	// // var w http.ResponseWriter
	// http.HandleFunc("/", test)

	log.Println("Server running on http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
	log.Println("Hello World!")
}

// func test(w http.ResponseWriter, r *http.Request) {
// 	TmpHome, err := template.ParseFiles("../frontend/index.html")
// 	if err != nil {
// 		log.Println("Error parsing index template:", err)
// 		// global.TmpHome = nil
// 	}
// 	if err := TmpHome.Execute(w, nil); err != nil {
// 		log.Println("Error exuctiong index template:", err)
// 		return
// 	}
// }
