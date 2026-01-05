'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Heart, Plus, Settings, Sparkles, Trophy, Star, Volume2, VolumeX } from 'lucide-react'

type AudioContextType = typeof AudioContext extends undefined ? any : AudioContext

export default function Home() {
  const [totalMerit, setTotalMerit] = useState(0)
  const [loading, setLoading] = useState(false)
  const [isAdminMode, setIsAdminMode] = useState(false)
  const [adminValue, setAdminValue] = useState('')
  const [pendingClicks, setPendingClicks] = useState(0) // 追踪待处理的点击数
  const [milestone, setMilestone] = useState<number | null>(null) // 里程碑状态
  const [showCelebration, setShowCelebration] = useState(false) // 庆祝动画显示
  const [soundEnabled, setSoundEnabled] = useState(true) // 音效开关
  const [audioContext, setAudioContext] = useState<AudioContextType | null>(null) // 音频上下文
  const [isAudioInitialized, setIsAudioInitialized] = useState(false) // 音频是否已初始化

  // 初始化音频上下文
  const initAudio = () => {
    if (!isAudioInitialized && soundEnabled) {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
        setAudioContext(ctx)
        setIsAudioInitialized(true)
        
        // 如果音频上下文被挂起，尝试恢复
        if (ctx.state === 'suspended') {
          ctx.resume()
        }
      } catch (error) {
        console.log('Audio initialization failed:', error)
      }
    }
  }

  // 播放音效
  const playSound = (soundType: 'click' | 'milestone' | 'bgm') => {
    if (!soundEnabled) return
    
    // 确保音频上下文已初始化
    if (!audioContext) {
      initAudio()
      // 初始化后立即重试播放
      setTimeout(() => playSound(soundType), 100)
      return
    }
    
    try {
      // 如果音频上下文被挂起，尝试恢复
      if (audioContext.state === 'suspended') {
        audioContext.resume().then(() => {
          // 恢复后重新播放音效
          setTimeout(() => playSound(soundType), 50)
        })
        return
      }
      
      switch (soundType) {
        case 'click':
          // 清脆的点击音
          const clickOsc = audioContext.createOscillator()
          const clickGain = audioContext.createGain()
          clickOsc.connect(clickGain)
          clickGain.connect(audioContext.destination)
          
          clickOsc.frequency.setValueAtTime(800, audioContext.currentTime)
          clickOsc.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1)
          clickGain.gain.setValueAtTime(0.3, audioContext.currentTime)
          clickGain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
          clickOsc.start(audioContext.currentTime)
          clickOsc.stop(audioContext.currentTime + 0.1)
          break
          
        case 'milestone':
          // 庆祝音效 - 上升的音调
          const notes = [523, 659, 784, 1047] // C, E, G, 高C
          notes.forEach((freq, index) => {
            const osc = audioContext.createOscillator()
            const gain = audioContext.createGain()
            osc.connect(gain)
            gain.connect(audioContext.destination)
            
            osc.frequency.setValueAtTime(freq, audioContext.currentTime + index * 0.15)
            gain.gain.setValueAtTime(0.4, audioContext.currentTime + index * 0.15)
            gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + index * 0.15 + 0.3)
            
            osc.start(audioContext.currentTime + index * 0.15)
            osc.stop(audioContext.currentTime + index * 0.15 + 0.3)
          })
          break
          
        case 'bgm':
          // 轻柔的背景音 - 简单的禅音
          const bgmOsc = audioContext.createOscillator()
          const bgmGain = audioContext.createGain()
          bgmOsc.connect(bgmGain)
          bgmGain.connect(audioContext.destination)
          
          bgmOsc.type = 'sine'
          bgmOsc.frequency.setValueAtTime(440, audioContext.currentTime) // A4音符
          bgmGain.gain.setValueAtTime(0.05, audioContext.currentTime) // 很轻的音量
          
          bgmOsc.start(audioContext.currentTime)
          bgmOsc.stop(audioContext.currentTime + 0.5)
          break
      }
    } catch (error) {
      console.log('Audio playback failed:', error)
    }
  }

  // 关闭庆祝动画
  const closeCelebration = () => {
    setShowCelebration(false)
  }

  // 检查里程碑
  const checkMilestone = (newMerit: number) => {
    if (newMerit > 0 && newMerit % 20 === 0) {
      const milestoneLevel = Math.floor(newMerit / 20)
      
      // 防止重复触发同一个里程碑（只有当milestone不为null且不同时才阻止）
      if (milestone !== null && milestone === milestoneLevel) return
      
      setMilestone(milestoneLevel)
      setShowCelebration(true)
      
      // 播放庆祝音效
      playSound('milestone')
      
      // 3秒后自动隐藏庆祝动画
      setTimeout(() => {
        setShowCelebration(false)
      }, 3000)
    }
  }

  // 获取功德总数
  const fetchMerit = async () => {
    try {
      const response = await fetch('/api/merit')
      const data = await response.json()
      setTotalMerit(data.totalMerit)
      
      // 页面加载时也检查里程碑（防止数据不一致）
      checkMilestone(data.totalMerit)
    } catch (error) {
      // 移除错误提示 - 保持界面简洁
    }
  }

  // 增加1点功德 - 优化快速点击处理
  const addMerit = async () => {
    // 确保音频上下文已初始化（用户交互后）
    if (!isAudioInitialized && soundEnabled) {
      initAudio()
    }
    
    // 立即增加待处理计数
    setPendingClicks(prev => prev + 1)
    
    // 立即更新UI - 乐观更新，确保每次点击都有响应
    const newMerit = totalMerit + 1
    setTotalMerit(newMerit)
    
    // 播放点击音效
    playSound('click')
    
    // 检查是否达到里程碑（每次点击都检查）
    checkMilestone(newMerit)
    
    // 如果已经在处理中，只增加计数，不重复发送请求
    if (loading) return
    
    setLoading(true)
    
    try {
      // 等待一小段时间来收集更多快速点击
      await new Promise(resolve => setTimeout(resolve, 30))
      
      // 获取所有待处理的点击数
      const clicksToProcess = pendingClicks + 1
      setPendingClicks(0) // 重置计数器
      
      if (clicksToProcess === 1) {
        // 单次点击使用原来的API
        const response = await fetch('/api/merit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        })
        
        if (!response.ok) {
          // API失败，回滚增加的功德数
          setTotalMerit(prev => prev - 1)
        }
      } else {
        // 多次点击使用批量API
        const response = await fetch('/api/merit/batch', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ count: clicksToProcess })
        })
        
        if (!response.ok) {
          // API失败，回滚所有增加的功德数
          setTotalMerit(prev => prev - clicksToProcess)
        }
        // 注意：这里不再检查里程碑，因为每次点击时已经检查过了
      }
    } catch (error) {
      // 网络错误，回滚所有增加的功德数
      const currentPending = pendingClicks
      setTotalMerit(prev => prev - currentPending - 1)
    } finally {
      // 非常短的延迟后允许再次点击
      setTimeout(() => setLoading(false), 30)
    }
  }

  // 管理员更新功德数
  const updateMerit = async () => {
    const newValue = parseInt(adminValue)
    if (isNaN(newValue) || newValue < 0) {
      // 移除输入错误提示
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/merit', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ totalMerit: newValue }),
      })
      
      if (response.ok) {
        const data = await response.json()
        setTotalMerit(data.totalMerit)
        // 移除成功提示
        setAdminValue('')
        setIsAdminMode(false)
      } else {
        // 移除错误提示
      }
    } catch (error) {
      // 移除错误提示
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMerit()
    
    // 添加全局点击监听器来初始化音频
    const handleFirstInteraction = () => {
      if (!isAudioInitialized && soundEnabled) {
        initAudio()
      }
    }
    
    // 监听多种用户交互事件
    document.addEventListener('click', handleFirstInteraction, { once: true })
    document.addEventListener('touchstart', handleFirstInteraction, { once: true })
    document.addEventListener('keydown', handleFirstInteraction, { once: true })
    
    return () => {
      document.removeEventListener('click', handleFirstInteraction)
      document.removeEventListener('touchstart', handleFirstInteraction)
      document.removeEventListener('keydown', handleFirstInteraction)
    }
  }, [soundEnabled, isAudioInitialized])

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50 flex flex-col relative overflow-hidden">
      {/* 庆祝动画 */}
      {showCelebration && milestone && (
        <div 
          className="fixed inset-0 flex items-center justify-center z-50"
          onClick={closeCelebration}
        >
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
          <div 
            className="relative bg-gradient-to-br from-amber-100 to-orange-100 rounded-3xl p-10 shadow-2xl border-2 border-amber-300 max-w-md mx-4 animate-bounce"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center space-y-6">
              <div className="flex justify-center space-x-3">
                <Trophy className="h-12 w-12 text-amber-600 animate-pulse" />
                <Star className="h-8 w-8 text-yellow-500 animate-spin" />
                <Sparkles className="h-10 w-10 text-orange-500 animate-pulse" />
              </div>
              <div className="space-y-3">
                <h2 className="text-3xl font-bold text-amber-900">🎉 功德里程碑！</h2>
                <p className="text-xl text-amber-800">
                  恭喜达到 <span className="font-bold text-amber-900">{milestone * 20}</span> 点功德！
                </p>
                <p className="text-base text-amber-700 italic">
                  {getMilestoneMessage(milestone)}
                </p>
              </div>
              <div className="flex justify-center space-x-2 pt-4">
                {[...Array(6)].map((_, i) => (
                  <Star
                    key={i}
                    className="h-5 w-5 text-yellow-400 animate-pulse"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
              <div className="text-sm text-amber-600 mt-4">
                点击任意位置关闭
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 flex items-center justify-center p-8">
        <Card className="w-full max-w-2xl shadow-xl border-amber-200 relative scale-105">
          {/* 音效控制按钮 */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSoundEnabled(!soundEnabled)
              // 切换音效时确保音频上下文已初始化
              if (!soundEnabled && !isAudioInitialized) {
                initAudio()
              }
              // 如果开启音效，播放一个测试音
              if (!soundEnabled && isAudioInitialized) {
                setTimeout(() => playSound('click'), 100)
              }
            }}
            className="absolute top-4 right-4 text-amber-600 hover:text-amber-800 hover:bg-amber-100 transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="h-5 w-5" />
            ) : (
              <VolumeX className="h-5 w-5" />
            )}
          </Button>
          
          <CardHeader className="text-center pb-6">
            <CardTitle className="flex items-center justify-center gap-3 text-3xl text-amber-800">
              <Heart className="h-10 w-10 text-red-500" />
              共享功德箱
            </CardTitle>
            <CardDescription className="text-amber-700 text-lg">
              积累功德，传递善意
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 px-8 py-6">
            {/* 功德显示 */}
            <div className="text-center space-y-4">
              <div className="text-base text-amber-600 font-medium">当前功德总数</div>
              <div className="relative inline-block">
                <div className="text-7xl font-bold text-amber-900 tabular-nums transition-all duration-300 transform relative">
                  <span className="relative z-10">{totalMerit.toLocaleString()}</span>
                  {loading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-4 h-4 bg-amber-500 rounded-full animate-ping"></div>
                    </div>
                  )}
                  {/* 添加微妙的发光效果 */}
                  <div className="absolute -inset-3 bg-amber-200/20 rounded-lg blur-sm animate-pulse"></div>
                </div>
              </div>
              <Badge variant="secondary" className="bg-amber-100 text-amber-800 px-4 py-2 text-sm">
                点功德
              </Badge>
              {/* 里程碑进度指示器 */}
              <div className="mt-4">
                <div className="text-sm text-amber-600 mb-2">距离下个里程碑</div>
                <div className="w-full bg-amber-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-amber-400 to-amber-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${(totalMerit % 20) * 5}%` }}
                  ></div>
                </div>
                <div className="text-sm text-amber-500 mt-2">
                  {20 - (totalMerit % 20)} 点功德达成 {Math.floor(totalMerit / 20) + 1} 级
                </div>
              </div>
            </div>

            <Separator className="bg-amber-200" />

            {/* 主要操作区域 */}
            {!isAdminMode ? (
              <div className="space-y-6">
                <Button
                  onClick={addMerit}
                  size="lg"
                  className="w-full bg-gradient-to-r from-red-500 to-amber-500 hover:from-red-600 hover:to-amber-600 text-white font-medium py-8 text-xl shadow-lg transition-all duration-200 hover:shadow-xl active:scale-95 transform relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <Heart className="h-6 w-6 mr-3 relative z-10" />
                  <span className="relative z-10">积累功德</span>
                  {loading && (
                    <div className="absolute right-6 top-1/2 -translate-y-1/2">
                      <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                    </div>
                  )}
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setIsAdminMode(true)}
                  className="w-full border-amber-300 text-amber-700 hover:bg-amber-50 transition-all duration-200 py-4 text-base"
                >
                  <Settings className="h-5 w-5 mr-3" />
                  管理员模式
                </Button>
              </div>
            ) : (
              /* 管理员模式 */
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-base font-medium text-amber-700">
                    设置功德总数
                  </label>
                  <Input
                    type="number"
                    value={adminValue}
                    onChange={(e) => setAdminValue(e.target.value)}
                    placeholder="输入新的功德总数"
                    className="border-amber-300 focus:border-amber-400 focus:ring-amber-200 h-12 text-base"
                    min="0"
                  />
                </div>
                
                <div className="flex gap-3">
                  <Button
                    onClick={updateMerit}
                    disabled={loading}
                    className="flex-1 bg-amber-600 hover:bg-amber-700 h-12 text-base"
                  >
                    更新
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAdminMode(false)
                      setAdminValue('')
                    }}
                    className="flex-1 border-amber-300 text-amber-700 hover:bg-amber-50 h-12 text-base"
                  >
                    取消
                  </Button>
                </div>
              </div>
            )}

            {/* 功德说明 */}
            <div className="text-center text-base text-amber-600 space-y-2 pt-4">
              <p>每一次点击都是一份善意的积累</p>
              <p>功德无量，福报绵长 🙏</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

// 获取里程碑鼓励文案
function getMilestoneMessage(level: number): string {
  const messages = [
    "初入法门，善心初启 ✨",
    "渐入佳境，功德日增 🌟",
    "精进不怠，福慧双修 ⭐",
    "道心坚定，善果渐熟 🌠",
    "功德圆满，福报绵长 🏆",
    "慈悲喜舍，智慧如海 💎",
    "六度万行，普度众生 🌈",
    "觉行圆满，成佛可期 🎯",
    "法喜充满，自在安乐 🕉️",
    "究竟涅槃，常乐我净 🌸"
  ]
  
  return messages[Math.min(level - 1, messages.length - 1)]
}