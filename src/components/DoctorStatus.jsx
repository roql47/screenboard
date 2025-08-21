import React, { useState, useEffect } from 'react'
import { Calendar, User, Edit3, Check, X, Plus, Minus } from 'lucide-react'

const DoctorSchedule = ({ isAdminMode }) => {
  const [editingCell, setEditingCell] = useState(null)
  const [editValue, setEditValue] = useState('')
  
  // localStorage에서 스케줄 데이터 불러오기 또는 기본값 사용
  const getInitialSchedule = () => {
    const savedSchedule = localStorage.getItem('hospitalSchedule')
    if (savedSchedule) {
      return JSON.parse(savedSchedule)
    }
    return {
      월: {
        오전: ['김영상', '이영상', '박민수'],
        오후: ['박영상', '최영상', '정현우']
      },
      화: {
        오전: ['이영상', '박영상', '강지연'],
        오후: ['김영상', '정영상', '윤서준']
      },
      수: {
        오전: ['박영상', '최영상', '장하늘'],
        오후: ['이영상', '김영상', '조예린']
      },
      목: {
        오전: ['최영상', '정영상', '김철수'],
        오후: ['박영상', '이영상', '이영희']
      },
      금: {
        오전: ['정영상', '김영상', '최수진'],
        오후: ['최영상', '박영상', '박민수']
      }
    }
  }
  
  // 교수님 외래 스케줄 데이터 (상태로 관리)
  const [schedule, setSchedule] = useState(getInitialSchedule)

  // 스케줄 데이터가 변경될 때마다 localStorage에 저장
  useEffect(() => {
    localStorage.setItem('hospitalSchedule', JSON.stringify(schedule))
  }, [schedule])

  const days = ['월', '화', '수', '목', '금']
  const times = ['오전', '오후']

  // 편집 시작
  const startEdit = (day, time, index, currentName) => {
    setEditingCell(`${day}-${time}-${index}`)
    setEditValue(currentName)
  }

  // 편집 저장
  const saveEdit = (day, time, index) => {
    if (editValue.trim()) {
      setSchedule(prev => ({
        ...prev,
        [day]: {
          ...prev[day],
          [time]: prev[day][time].map((name, i) => 
            i === index ? editValue.trim() : name
          )
        }
      }))
    }
    setEditingCell(null)
    setEditValue('')
  }

  // 편집 취소
  const cancelEdit = () => {
    setEditingCell(null)
    setEditValue('')
  }

  // 의사 추가
  const addDoctor = (day, time) => {
    const newDoctorName = prompt('추가할 의사 이름을 입력하세요:')
    if (newDoctorName && newDoctorName.trim()) {
      setSchedule(prev => ({
        ...prev,
        [day]: {
          ...prev[day],
          [time]: [...prev[day][time], newDoctorName.trim()]
        }
      }))
    }
  }

  // 의사 제거
  const removeDoctor = (day, time, index) => {
    if (schedule[day][time].length > 1) { // 최소 1명은 유지
      setSchedule(prev => ({
        ...prev,
        [day]: {
          ...prev[day],
          [time]: prev[day][time].filter((_, i) => i !== index)
        }
      }))
    }
  }

  return (
    <div className="bg-black/40 backdrop-blur-md rounded-2xl p-6 board-shadow border border-gray-700">
      <div className="flex items-center gap-3 mb-6">
        <Calendar className="w-6 h-6 text-blue-400" />
        <h3 className="text-xl font-semibold text-white">외래 진료일정</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="border border-gray-600 bg-gray-800/50 p-3 text-white font-semibold text-center">
                시간
              </th>
              {days.map((day) => (
                <th key={day} className="border border-gray-600 bg-gray-800/50 p-3 text-white font-semibold text-center min-w-[120px]">
                  {day}요일
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {times.map((time) => (
              <tr key={time}>
                <td className="border border-gray-600 bg-gray-800/30 p-3 text-white font-semibold text-center">
                  {time}
                </td>
                {days.map((day) => (
                  <td key={`${day}-${time}`} className="border border-gray-600 p-2 text-center">
                    <div className="space-y-1">
                      {schedule[day][time].map((doctor, index) => {
                        const cellKey = `${day}-${time}-${index}`
                        const isEditing = editingCell === cellKey
                        
                        return (
                          <div
                            key={index}
                            className={`
                              flex items-center justify-center gap-1 p-2 bg-blue-900/20 rounded-lg border border-blue-700/30 relative group
                              ${isAdminMode ? 'hover:bg-blue-800/30' : ''}
                            `}
                          >
                            {isEditing ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  className="w-16 px-1 py-1 bg-gray-800 border border-gray-600 rounded text-white text-xs text-center"
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter') saveEdit(day, time, index)
                                    if (e.key === 'Escape') cancelEdit()
                                  }}
                                  autoFocus
                                />
                                <button
                                  onClick={() => saveEdit(day, time, index)}
                                  className="p-1 text-green-400 hover:bg-green-600/20 rounded"
                                  title="저장"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={cancelEdit}
                                  className="p-1 text-red-400 hover:bg-red-600/20 rounded"
                                  title="취소"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <User className="w-3 h-3 text-blue-400" />
                                <span className="text-sm text-blue-200 font-medium whitespace-nowrap">
                                  {doctor}
                                </span>
                                {isAdminMode && (
                                  <div className="absolute -top-1 -right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                      onClick={() => startEdit(day, time, index, doctor)}
                                      className="p-1 bg-gray-600/20 border border-gray-500 rounded text-gray-300 hover:bg-gray-600/30"
                                      title="편집"
                                    >
                                      <Edit3 className="w-2 h-2" />
                                    </button>
                                    {schedule[day][time].length > 1 && (
                                      <button
                                        onClick={() => removeDoctor(day, time, index)}
                                        className="p-1 bg-red-600/20 border border-red-500 rounded text-red-300 hover:bg-red-600/30"
                                        title="제거"
                                      >
                                        <Minus className="w-2 h-2" />
                                      </button>
                                    )}
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        )
                      })}
                      
                      {/* 의사 추가 버튼 */}
                      {isAdminMode && (
                        <button
                          onClick={() => addDoctor(day, time)}
                          className="w-full p-2 bg-green-900/20 border-2 border-dashed border-green-700/50 rounded-lg text-green-300 hover:bg-green-800/30 hover:border-green-600/70 transition-all"
                          title="의사 추가"
                        >
                          <Plus className="w-4 h-4 mx-auto" />
                        </button>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 범례 */}
      <div className="mt-4 flex items-center justify-center gap-4 text-sm text-gray-400">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
          <span>외래 진료</span>
        </div>
      </div>
    </div>
  )
}

export default DoctorSchedule
