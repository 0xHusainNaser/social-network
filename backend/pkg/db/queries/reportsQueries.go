package queries

import (
	"errors"
	"fmt"
	"log"
	"social-network/pkg/global"
)

func SetReport(report global.Report) error {
	query := `
	 	INSERT INTO reports 
		(content, object_id, object_type, reporter_id)
		VALUES
		(?, ?, ?, ?)
	`

	_, err := global.DB.Exec(query, report.Content, report.ObjectID, report.ObjectType, report.ReporterID)
	return err
}

// returns err == nil if the object exists
func CheckObject(objectType string, id int) error {
	var columnName string

	switch objectType {
	case "users":
		columnName = "user_id"
	case "posts":
		columnName = "post_id"
	case "events":
		columnName = "event_id"
	case "post_comments":
		columnName = "comment_id"
	case "groups":
		columnName = "group_id"
	case "direct_messages", "chat_messages":
		columnName = "message_id"
	default:
		return errors.New("Invalid Type")
	}

	query := fmt.Sprintf(`
		SELECT NULL FROM %s WHERE %s = ?
	`, objectType, columnName)
	var temp any
	err := global.DB.QueryRow(query, id).Scan(&temp)
	log.Printf("error %s:{ MAD } - %v", "ERROR", err)
	return err
}

func GetReports() ([]global.Report, error) {
	query := `
		SELECT * FROM reports
		ORDER BY created_at DESC
	`
	reports := make([]global.Report, 0)
	rows, err := global.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var report global.Report
		err := rows.Scan(&report.ID, &report.Content, &report.ObjectID, &report.ObjectType, &report.ReporterID, &report.TimeStamp)
		if err != nil {
			return nil, err
		}
		reports = append(reports, report)
	}
	return reports, err
}
func GetReportsByObject(objectType string, objectId int) ([]global.Report, error) {
	query := `
		SELECT * FROM reports
		WHERE object_id = ? AND object_type = ?
		ORDER BY created_at DESC
	`
	reports := make([]global.Report, 0)
	rows, err := global.DB.Query(query, objectId, objectType)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var report global.Report
		err := rows.Scan(&report.ID, &report.Content, &report.ObjectID, &report.ObjectType, &report.ReporterID, &report.TimeStamp)
		if err != nil {
			return nil, err
		}
		reports = append(reports, report)
	}
	return reports, err
}

func GetReport(reportID int) (global.Report, error) {
	query := `
		SELECT * FROM reports
		WHERE report_id = ?
	`
	var report global.Report
	err := global.DB.QueryRow(query, reportID).Scan(&report.ID, &report.Content, &report.ObjectID, &report.ObjectType, &report.ReporterID, &report.TimeStamp)
	if err != nil {
		return global.Report{}, err
	}
	return report, nil
}

func GetModeratorReports() ([]global.Report, error) {
	query := `
		SELECT * FROM reports
		WHERE object_type = "posts" OR object_type = "post_comments";
	`
	reports := make([]global.Report, 0)
	rows, err := global.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var report global.Report
		err := rows.Scan(&report.ID, &report.Content, &report.ObjectID, &report.ObjectType, &report.ReporterID, &report.TimeStamp)
		if err != nil {
			return nil, err
		}
		reports = append(reports, report)
	}
	return reports, err
}
func GetModeratorReportsByObject(objectType string, objectId int) ([]global.Report, error) {
	query := `
		SELECT * FROM reports
		WHERE (object_type = "posts" OR object_type = "post_comments") AND (object_id = ? AND object_type = ?);
	`
	reports := make([]global.Report, 0)
	rows, err := global.DB.Query(query, objectId, objectType)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var report global.Report
		err := rows.Scan(&report.ID, &report.Content, &report.ObjectID, &report.ObjectType, &report.ReporterID, &report.TimeStamp)
		if err != nil {
			return nil, err
		}
		reports = append(reports, report)
	}
	return reports, err
}
