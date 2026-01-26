package images

import (
	"errors"
	"io"
	"log"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"social-network/pkg/global"
	"strings"

	"github.com/gofrs/uuid/v5"
)

const (
	maxFileSize = 2_000_000
	uploadDir   = "./uploads"
)

func HandleImage(file multipart.File, header *multipart.FileHeader) (global.Image, error) {
	if header.Size > maxFileSize {
		return global.Image{}, errors.New("Invalid Image Size")
	}

	b, err := io.ReadAll(file)
	if err != nil {
		return global.Image{}, errors.New("Failed To Read Image")
	}
	u, err := uuid.NewV4()
	if err != nil {
		return global.Image{}, err
	}
	
	detected := http.DetectContentType(b)
	parts := strings.Split(detected, "/")
	detected = parts[len(parts)-1]
	log.Println(detected)
	if !slices.Contains([]string{"jpeg", "gif", "png"}, detected) {
		return global.Image{}, errors.New("Invalid File Type")
	}

	uuidStr := u.String()
	image := global.Image{
		Data: b,
		Name: uuidStr,
		Type: detected,
		Size: header.Size,
	}

	image.Name = image.Name + "." + image.Type

	err = SaveImageToDisk(image)
	if err != nil {
		return global.Image{}, err
	}
	return image, nil
}

func SaveImageToDisk(image global.Image) error {
	if len(image.Data) == 0 {
		return errors.New("Empty Image Bytes")
	}

	if err := os.MkdirAll(uploadDir, 0755); err != nil {
		return err
	}
	dstPath := filepath.Join(uploadDir, image.Name)

	if err := os.WriteFile(dstPath, image.Data, 0644); err != nil {
		return err
	}

	return nil
}
