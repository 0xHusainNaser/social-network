import React, { useEffect, useState } from 'react'
import { API } from '../../../api/general'
import { LimitLength } from '../../../utils/helpers'
import '../css/Logs.css'

const ShowLogs = () => {
  const [logs, setLogs] = useState([])
  const [timer, setTimer] = useState(5)
  const excludedKeys = ['note', 'response']
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API('/admin/logs')).Logs
      setLogs(data.slice(0, 5))
      setTimer(5)
    }
    asyncEffect()
    const interval = setInterval(asyncEffect, 5000)
    const timerInterval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)

    return () => {
      clearInterval(interval)
      clearInterval(timerInterval)
    }
  }, [])
  if (!logs.length) return

  return (
    <>
      <div className="logs">
        <p>Next Update In {timer}s</p>

        <table className="logs-table">
          <thead>
            <tr>
              {Object.keys(logs[0])
                .filter((key) => !excludedKeys.includes(key))
                .map((key) => (
                  <th key={key}>{key}</th>
                ))}
            </tr>
          </thead>

          <tbody>
            {logs.map((log, row) => (
              <tr key={row}>
                {Object.entries(log)
                  .filter(([key]) => !excludedKeys.includes(key))
                  .map(([key, value], col) => (
                    <td key={col}>{LimitLength(value, 30)}</td>
                  ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default ShowLogs
