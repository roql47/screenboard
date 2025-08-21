import React, { useState } from 'react'
import { Clock, User, Stethoscope, Edit3, Check, X, Plus, Trash2 } from 'lucide-react'

const PatientQueue = ({ patients, roomTitle, isAdminMode, isPrivacyMode, onUpdatePatientName, onUpdatePatientNumber, onUpdatePatientStatus, onAddPatient, onDeletePatient }) => {
  const [editingPatient, setEditingPatient] = useState(null)
  const [editValues, setEditValues] = useState({ name: '', number: '' })
  const [showAddForm, setShowAddForm] = useState(false)
  const [newPatient, setNewPatient] = useState({
    number: '',
    name: '',
    doctor: '',
    status: 'waiting'
  })
  const getStatusColor = (status) => {
    switch (status) {
      case 'procedure':
        return 'bg-orange-900/30 border-orange-500 text-orange-200'
      case 'waiting':
        return 'bg-blue-900/30 border-blue-500 text-blue-200'
      case 'completed':
        return 'bg-gray-800/30 border-gray-500 text-gray-400'
      default:
        return 'bg-gray-800/30 border-gray-500 text-gray-300'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'procedure':
        return '시술중'
      case 'waiting':
        return '대기중'
      case 'completed':
        return '완료'
      default:
        return '대기중'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'procedure':
        return <div className="w-3 h-3 bg-orange-400 rounded-full animate-pulse"></div>
      case 'waiting':
        return <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
      case 'completed':
        return <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
      default:
        return <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
    }
  }

  // 편집 시작
  const startEdit = (patient) => {
    setEditingPatient(patient.id)
    setEditValues({ name: patient.name, number: patient.number })
  }

  // 편집 저장
  const saveEdit = () => {
    if (editValues.name.trim()) {
      onUpdatePatientName(editingPatient, editValues.name.trim())
    }
    if (editValues.number.trim()) {
      onUpdatePatientNumber(editingPatient, editValues.number.trim())
    }
    setEditingPatient(null)
    setEditValues({ name: '', number: '' })
  }

  // 편집 취소
  const cancelEdit = () => {
    setEditingPatient(null)
    setEditValues({ name: '', number: '' })
  }

  // 상태 변경
  const handleStatusChange = (patientId, newStatus) => {
    onUpdatePatientStatus(patientId, newStatus)
  }

  // 환자 추가 폼 표시/숨기기
  const toggleAddForm = () => {
    setShowAddForm(!showAddForm)
    setNewPatient({
      number: '',
      name: '',
      doctor: '',
      status: 'waiting'
    })
  }

  // 새 환자 추가
  const handleAddPatient = () => {
    if (newPatient.number.trim() && newPatient.name.trim() && newPatient.doctor.trim()) {
      onAddPatient({
        ...newPatient,
        room: roomTitle
      })
      toggleAddForm()
    }
  }

  // 환자 삭제
  const handleDeletePatient = (patientId) => {
    if (window.confirm('정말로 이 환자를 삭제하시겠습니까?')) {
      onDeletePatient(patientId)
    }
  }

  // 개인정보 마스킹 함수
  const maskPersonalInfo = (text, type = 'name') => {
    if (!isPrivacyMode) return text // 개인정보 보호 모드가 꺼져있으면 원본 반환
    
    if (type === 'name') {
      // 이름 마스킹: 첫 글자만 보이고 나머지는 **
      if (text.length <= 1) return text
      return text.charAt(0) + '**'
    } else if (type === 'number') {
      // 등록번호 마스킹: 앞 2자리만 보이고 나머지는 **
      if (text.length <= 2) return text
      return text.substring(0, 2) + '**'
    }
    
    return text
  }

  return (
    <div className="bg-black/40 backdrop-blur-md rounded-2xl p-6 board-shadow border border-gray-700">
      <div className="flex items-center gap-3 mb-6">
        <User className="w-8 h-8 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">{roomTitle}</h2>
      </div>

      <div className="space-y-3">
        {patients
          .sort((a, b) => {
            // 시술중이 맨 위
            if (a.status === 'procedure' && b.status !== 'procedure') return -1
            if (b.status === 'procedure' && a.status !== 'procedure') return 1
            // 그 다음 대기중
            if (a.status === 'waiting' && b.status === 'completed') return -1
            if (b.status === 'waiting' && a.status === 'completed') return 1
            // 같은 상태끼리는 ID 순서
            return a.id - b.id
          })
          .map((patient) => (
            <div
              key={patient.id}
              className={`
                p-4 rounded-xl border-2 transition-all duration-300
                ${getStatusColor(patient.status)}
                ${patient.status === 'procedure' ? 'animate-pulse scale-105' : ''}
                ${patient.status === 'completed' ? 'opacity-60' : ''}
              `}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {getStatusIcon(patient.status)}
                  
                  <div className="flex-1 min-w-0">
                    {editingPatient === patient.id ? (
                      // 편집 모드
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editValues.number}
                          onChange={(e) => setEditValues(prev => ({ ...prev, number: e.target.value }))}
                          className="px-2 py-1 bg-gray-800 border border-gray-600 rounded text-white text-sm font-bold digital-font"
                          placeholder="등록번호"
                        />
                        <input
                          type="text"
                          value={editValues.name}
                          onChange={(e) => setEditValues(prev => ({ ...prev, name: e.target.value }))}
                          className="px-2 py-1 bg-gray-800 border border-gray-600 rounded text-white text-sm"
                          placeholder="환자명"
                        />
                      </div>
                    ) : (
                      // 일반 표시 모드
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-lg font-bold digital-font text-white">
                            {maskPersonalInfo(patient.number, 'number')}
                          </div>
                          <div className="text-sm opacity-75 text-gray-300">
                            {maskPersonalInfo(patient.name, 'name')}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Stethoscope className="w-4 h-4 text-gray-400" />
                          <div>
                            <div className="text-sm font-medium text-white">{patient.room}</div>
                            <div className="text-xs opacity-75 text-gray-400">{patient.doctor}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  {/* 상태 표시/변경 */}
                  <div className="flex items-center gap-2">
                    {isAdminMode ? (
                      <select
                        value={patient.status}
                        onChange={(e) => handleStatusChange(patient.id, e.target.value)}
                        className="px-2 py-1 bg-gray-800 border border-gray-600 rounded text-white text-xs"
                      >
                        <option value="waiting">대기중</option>
                        <option value="procedure">시술중</option>
                        <option value="completed">완료</option>
                      </select>
                    ) : (
                      <div className={`
                        px-2 py-1 rounded-full text-xs font-semibold
                        ${patient.status === 'procedure' ? 'bg-orange-600 text-white' : 
                          patient.status === 'completed' ? 'bg-gray-600/40 text-gray-300' : 
                          'bg-blue-600/40 text-blue-200'}
                      `}>
                        {getStatusText(patient.status)}
                      </div>
                    )}
                    
                    {/* 편집 버튼 */}
                    {isAdminMode && (
                      <div className="flex gap-1">
                        {editingPatient === patient.id ? (
                          <>
                            <button
                              onClick={saveEdit}
                              className="p-1 bg-green-600/20 border border-green-500 rounded text-green-300 hover:bg-green-600/30"
                              title="저장"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="p-1 bg-red-600/20 border border-red-500 rounded text-red-300 hover:bg-red-600/30"
                              title="취소"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEdit(patient)}
                              className="p-1 bg-gray-600/20 border border-gray-500 rounded text-gray-300 hover:bg-gray-600/30"
                              title="편집"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeletePatient(patient.id)}
                              className="p-1 bg-red-600/20 border border-red-500 rounded text-red-300 hover:bg-red-600/30"
                              title="삭제"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* 시술 시간 */}
                  {patient.status === 'procedure' && (
                    <div className="flex items-center gap-1 text-xs text-orange-400">
                      <Clock className="w-3 h-3" />
                      <span>{patient.waitTime}분</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

        {/* 환자 추가 버튼 및 폼 */}
        {isAdminMode && (
          <div className="mt-4">
            {!showAddForm ? (
              <button
                onClick={toggleAddForm}
                className="w-full p-4 bg-green-900/20 border-2 border-dashed border-green-700/50 rounded-xl text-green-300 hover:bg-green-800/30 hover:border-green-600/70 transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                <span>환자 추가</span>
              </button>
            ) : (
              <div className="p-4 bg-green-900/20 border-2 border-green-700/50 rounded-xl">
                <h4 className="text-green-300 font-semibold mb-3">새 환자 추가</h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="등록번호 (예: A001)"
                      value={newPatient.number}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, number: e.target.value }))}
                      className="px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white text-sm"
                    />
                    <input
                      type="text"
                      placeholder="환자명"
                      value={newPatient.name}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, name: e.target.value }))}
                      className="px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="담당의사"
                      value={newPatient.doctor}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, doctor: e.target.value }))}
                      className="px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white text-sm"
                    />
                    <select
                      value={newPatient.status}
                      onChange={(e) => setNewPatient(prev => ({ ...prev, status: e.target.value }))}
                      className="px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white text-sm"
                    >
                      <option value="waiting">대기중</option>
                      <option value="procedure">시술중</option>
                      <option value="completed">완료</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddPatient}
                      className="flex-1 px-4 py-2 bg-green-600/20 border border-green-500 rounded text-green-300 hover:bg-green-600/30 transition-colors"
                    >
                      추가
                    </button>
                    <button
                      onClick={toggleAddForm}
                      className="flex-1 px-4 py-2 bg-gray-600/20 border border-gray-500 rounded text-gray-300 hover:bg-gray-600/30 transition-colors"
                    >
                      취소
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default PatientQueue
