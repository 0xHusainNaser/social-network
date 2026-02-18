package middleware

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/http/httputil"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"strings"
)

const path = "Logs"

func Logger(r *http.Request) {
	logged := global.Log{}
	dump, _ := httputil.DumpRequest(r, false)
	session, _ := AuthMW(r)
	var err error
	logged.Headers = string(dump)
	logged.Level = "INFO"
	logged.UserID = session.UserID
	logged.Method = r.Method
	logged.Body = getBody(r)
	logged.Url = r.URL.Path

	err = queries.SetLog(logged)
	if err != nil {
		log.Printf("error %s:{ LOG } - %v", path, err)
	}
}

func getBody(r *http.Request) string {
	if r.Body == nil {
		return ""
	}

	bodyBytes, err := io.ReadAll(r.Body)
	if err != nil {
		return ""
	}
	defer r.Body.Close()

	// Restore body for later handlers
	r.Body = io.NopCloser(bytes.NewBuffer(bodyBytes))

	var out strings.Builder

	r2 := r.Clone(r.Context())
	r2.Body = io.NopCloser(bytes.NewReader(bodyBytes))

	if err := r2.ParseMultipartForm(5 << 20); err == nil {
		if len(r2.PostForm) > 0 {
			if r2.PostForm.Has("body") {
				r2.PostForm.Set("body", "REDACTED")
			}
			if r2.PostForm.Has("image") {
				r2.PostForm.Set("image", "REDACTED")
			}
			if _, exists := (r2.MultipartForm.File["image"]); exists {
				r2.PostForm.Set("image", "REDACTED")
			}
			out.WriteString(fmt.Sprintf("PostForm:\n%+v\n", r2.PostForm))
		}
	}

	var data map[string]any
	if err := json.Unmarshal(bodyBytes, &data); err == nil && len(data) > 0 {
		if _, ok := data["body"]; ok {
			data["body"] = "REDACTED"
		}
		if _, ok := data["image"]; ok {
			data["image"] = "REDACTED"
		}
		out.WriteString(fmt.Sprintf("JSON:\n%+v\n", data))
	}

	return out.String()
}
