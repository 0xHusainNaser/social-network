package uploads

import (
	"net/http"
	"social-network/pkg/global"
	"social-network/pkg/responses"
)

const path = "UploadConfig"

type UploadConfig struct {
	MaxFileSize int64 `json:"maxFileSize"`
}

func GetUploadConfig(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		responses.InvalidMethod(w, path)
		return
	}

	config := UploadConfig{
		MaxFileSize: global.MaxFileSize,
	}
	responses.SuccussFetch(w, config, path)
}
