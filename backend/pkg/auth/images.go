package auth

import (
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"strings"
)

const (
	maxFileSize = 2_000_000
	uploadDir   = "./uploads"
)

func BuildImageRequest(r *http.Request) (global.ImageRequest, error) {
	username := r.FormValue("username")
	imgType := r.FormValue("type")

	file, fh, err := r.FormFile("image")
	if err != nil {
		return global.ImageRequest{}, errors.New("image is required")
	}
	defer file.Close()

	if fh.Size > maxFileSize {
		return global.ImageRequest{}, errors.New("file too large")
	}

	b, err := io.ReadAll(file)
	if err != nil {
		return global.ImageRequest{}, errors.New("failed to read image")
	}

	return global.ImageRequest{
		Username: username,
		Type:     imgType,
		Image:    b,
		Filename: filepath.Base(fh.Filename),
		MimeType: fh.Header.Get("Content-Type"),
		Size:     fh.Size,
	}, nil
}

func SaveImageToDisk(req global.ImageRequest) (string, error) {
	if len(req.Image) == 0 {
		return "", errors.New("empty image bytes")
	}

	if err := os.MkdirAll(uploadDir, 0755); err != nil {
		return "", err
	}

	dstPath := filepath.Join(uploadDir, req.Filename)

	if err := os.WriteFile(dstPath, req.Image, 0644); err != nil {
		return "", err
	}

	return dstPath, nil
}

func ImageHandler(w http.ResponseWriter, r *http.Request) {
	err := middleware.IPThrottleMW(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusTooManyRequests)
	}
	if r.Method != http.MethodPost {
		JsonResponse(w, "image", "Method not allowed", http.StatusBadRequest)
		return
	}

	r.Body = http.MaxBytesReader(w, r.Body, maxFileSize+512_000)

	if err := r.ParseMultipartForm(32 << 20); err != nil {
		return
	}

	req, err := BuildImageRequest(r)
	if err != nil {
		return
	}

	if isProfile := TypeValidating(w, req); isProfile {
		JsonResponse(w, "Image", "Profile image queued for verification", http.StatusOK)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"message": "Image Saved Successfully",
	})
}

func TypeValidating(w http.ResponseWriter, req global.ImageRequest) bool {
	switch req.Type {
	case "profile":
		normalizedUsername := strings.ToLower(req.Username)
		updatedPending := false
		log.Printf("ImgPendingUsers:%#v\n", global.PendingUsers)
		global.Mu.Lock()
		for email, pending := range global.PendingUsers {
			if strings.EqualFold(pending.Username, normalizedUsername) {
				pending.Image = req
				global.PendingUsers[email] = pending
				updatedPending = true
				break
			}
		}
		if !updatedPending {
			log.Println("No Pending!!!")
			global.PendingImages[normalizedUsername] = req
		}
		global.Mu.Unlock()

		return true
	case "post":

	case "comment":
	default:
		return false
	}
	if _, err := SaveImageToDisk(req); err != nil {
		JsonResponse(w, "Image", "cannot save file", http.StatusInternalServerError)
		return false
	}
	return true
}
