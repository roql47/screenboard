import React, { useState, useEffect } from 'react'
import { Clock, Users, Bell, Settings, Lock, Unlock, Eye, EyeOff } from 'lucide-react'
import PatientQueue from './PatientQueue'
import CurrentTime from './CurrentTime'
import DoctorSchedule from './DoctorStatus'
import PatientSummary from './PatientSummary'

const HospitalBoard = () => {
  const [isAdminMode, setIsAdminMode] = useState(false)
  const [isPrivacyMode, setIsPrivacyMode] = useState(true)
  
  // localStorage에서 환자 데이터 불러오기 또는 빈 배열로 시작
  const getInitialPatients = () => {
    const savedPatients = localStorage.getItem('hospitalPatients')
    if (savedPatients) {
      return JSON.parse(savedPatients)
    }
    return [] // 빈 배열로 시작
  }
  
  const [patients, setPatients] = useState(getInitialPatients)

  // 환자 데이터가 변경될 때마다 localStorage에 저장
  useEffect(() => {
    localStorage.setItem('hospitalPatients', JSON.stringify(patients))
  }, [patients])

  // 환자 정보 업데이트 함수들
  const updatePatientName = (patientId, newName) => {
    setPatients(prevPatients =>
      prevPatients.map(patient =>
        patient.id === patientId ? { ...patient, name: newName } : patient
      )
    )
  }

  const updatePatientNumber = (patientId, newNumber) => {
    setPatients(prevPatients =>
      prevPatients.map(patient =>
        patient.id === patientId ? { ...patient, number: newNumber } : patient
      )
    )
  }

  const updatePatientStatus = (patientId, newStatus) => {
    setPatients(prevPatients =>
      prevPatients.map(patient =>
        patient.id === patientId 
          ? { 
              ...patient, 
              status: newStatus, 
              waitTime: newStatus === 'procedure' ? 0 : 
                       newStatus === 'completed' ? 0 : 
                       patient.waitTime 
            }
          : patient
      )
    )
  }

  // 환자 추가
  const addPatient = (patientData) => {
    const newId = patients.length > 0 ? Math.max(...patients.map(p => p.id)) + 1 : 1
    const newPatient = {
      id: newId,
      number: patientData.number,
      name: patientData.name,
      room: patientData.room,
      doctor: patientData.doctor,
      status: patientData.status || 'waiting',
      waitTime: 0 // 모든 상태에서 0분부터 시작
    }
    setPatients(prevPatients => [...prevPatients, newPatient])
  }

  // 환자 삭제
  const deletePatient = (patientId) => {
    setPatients(prevPatients => prevPatients.filter(patient => patient.id !== patientId))
  }

  // 실시간 업데이트 시뮬레이션
  useEffect(() => {
    const interval = setInterval(() => {
      setPatients(prevPatients => 
        prevPatients.map(patient => ({
          ...patient,
          waitTime: patient.status === 'procedure' ? patient.waitTime + 1 : patient.waitTime
        }))
      )
    }, 60000) // 1분마다 시술시간 증가

    return () => clearInterval(interval)
  }, [])

  // 환자 상태 변경 시뮬레이션
  useEffect(() => {
    const interval = setInterval(() => {
      setPatients(prevPatients => {
        const newPatients = [...prevPatients]
        const randomIndex = Math.floor(Math.random() * newPatients.length)
        const currentPatient = newPatients[randomIndex]
        
        if (currentPatient.status === 'procedure' && Math.random() > 0.7) {
          newPatients[randomIndex] = { ...currentPatient, status: 'completed' }
        } else if (currentPatient.status === 'waiting' && Math.random() > 0.9) {
          newPatients[randomIndex] = { ...currentPatient, status: 'procedure', waitTime: 0 }
        }
        
        return newPatients
      })
    }, 10000) // 10초마다 상태 변경 확률

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen p-3 md:p-6">
      <div className="max-w-full mx-auto px-4">
        {/* 헤더 */}
        <div className="text-center mb-8 relative">
          {/* 버튼들 */}
          <div className="absolute top-0 right-0 flex gap-2">
            {/* 개인정보 보호 토글 버튼 */}
            <button
              onClick={() => setIsPrivacyMode(!isPrivacyMode)}
              className={`
                p-3 rounded-xl transition-all duration-300
                ${isPrivacyMode 
                  ? 'bg-blue-600/20 border-blue-500 text-blue-300 hover:bg-blue-600/30' 
                  : 'bg-orange-600/20 border-orange-500 text-orange-300 hover:bg-orange-600/30'
                }
                border-2 backdrop-blur-md
              `}
              title={isPrivacyMode ? "개인정보 표시" : "개인정보 숨김"}
            >
              {isPrivacyMode ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
            </button>
            
            {/* 관리자 모드 토글 버튼 */}
            <button
              onClick={() => setIsAdminMode(!isAdminMode)}
              className={`
                p-3 rounded-xl transition-all duration-300
                ${isAdminMode 
                  ? 'bg-red-600/20 border-red-500 text-red-300 hover:bg-red-600/30' 
                  : 'bg-gray-600/20 border-gray-500 text-gray-300 hover:bg-gray-600/30'
                }
                border-2 backdrop-blur-md
              `}
              title={isAdminMode ? "관리자 모드 종료" : "관리자 모드 시작"}
            >
              {isAdminMode ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
            </button>
          </div>

          <div className="flex items-center justify-center gap-4 mb-4">
            <h1 className="text-4xl md:text-6xl font-bold text-white">
              심장뇌혈관 시술센터 전광판
            </h1>
          </div>

          
          <CurrentTime />
        </div>

        {/* 메인 콘텐츠 */}
        <div className="grid grid-cols-1 xl:grid-cols-10 gap-8">
          {/* 메인 영역 - Angio방들 */}
          <div className="xl:col-span-8 space-y-6">
            {/* Angio방들 3열 배치 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Angio 1R */}
              <div>
                <PatientQueue 
                  patients={patients.filter(p => p.room === 'Angio 1R')} 
                  roomTitle="Angio 1R"
                  isAdminMode={isAdminMode}
                  isPrivacyMode={isPrivacyMode}
                  onUpdatePatientName={updatePatientName}
                  onUpdatePatientNumber={updatePatientNumber}
                  onUpdatePatientStatus={updatePatientStatus}
                  onAddPatient={addPatient}
                  onDeletePatient={deletePatient}
                />
              </div>

              {/* Angio 2R */}
              <div>
                <PatientQueue 
                  patients={patients.filter(p => p.room === 'Angio 2R')} 
                  roomTitle="Angio 2R"
                  isAdminMode={isAdminMode}
                  isPrivacyMode={isPrivacyMode}
                  onUpdatePatientName={updatePatientName}
                  onUpdatePatientNumber={updatePatientNumber}
                  onUpdatePatientStatus={updatePatientStatus}
                  onAddPatient={addPatient}
                  onDeletePatient={deletePatient}
                />
              </div>

              {/* Angio 3R */}
              <div>
                <PatientQueue 
                  patients={patients.filter(p => p.room === 'Angio 3R')} 
                  roomTitle="Angio 3R"
                  isAdminMode={isAdminMode}
                  isPrivacyMode={isPrivacyMode}
                  onUpdatePatientName={updatePatientName}
                  onUpdatePatientNumber={updatePatientNumber}
                  onUpdatePatientStatus={updatePatientStatus}
                  onAddPatient={addPatient}
                  onDeletePatient={deletePatient}
                />
              </div>
            </div>

            {/* 외래 진료일정 */}
            <div>
              <DoctorSchedule isAdminMode={isAdminMode} />
            </div>
          </div>

          {/* 사이드바 - 환자 요약 */}
          <div className="xl:col-span-2">
            <PatientSummary patients={patients} isPrivacyMode={isPrivacyMode} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default HospitalBoard
