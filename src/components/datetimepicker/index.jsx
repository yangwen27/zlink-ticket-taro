import React, { cloneElement, Component } from 'react'
import PropTypes from 'prop-types'
import { View, Text, PickerView, PickerViewColumn } from '@tarojs/components'
import { getPickerViewList, getDate, getArrWithTime, formatDate, getDayList } from './utils'
import './index.scss'

export default class DateTimePicker extends Component {
  constructor(props) {
    super(props)
    this.state = {
      yearList: [], //年 -下拉
      monthLsit: [], //月 -下拉
      dayList: [], //日 -下拉
      hourList: [], //时 -下拉
      minuteList: [], //分 -下拉
      selectIndexList: [1, 1, 1, 1, 1], //PickerViewColumn选择的索引
      fmtInitValue: '', //初始值
      current: '', //当前选择的数据
      visible: false, //是否可见
      hasChange: false, //是否更改
      year: '', //时间值
      month: '',
      day: '',
      hour: '',
      minute: ''
    }
  }
  static options = {
    addGlobalClass: true
  }
  componentDidMount() {
    const { initValue } = this.props
    const fmtInitValue = getDate(initValue)
    const selectIndexList = []
    const arr = getArrWithTime(fmtInitValue || getDate()) //优先当前选择的值，其次默认值，其次当前值
    const { yearList, monthLsit, dayList, hourList, minuteList } = getPickerViewList()
    const [year, month, day, hour, minute] = arr

    //根据arr  数据索引
    selectIndexList[0] = yearList.indexOf(arr[0] + '年')
    selectIndexList[1] = monthLsit.indexOf(arr[1] + '月')
    selectIndexList[2] = dayList.indexOf(arr[2] + '日')
    selectIndexList[3] = hourList.indexOf(arr[3] + '点')
    selectIndexList[4] = minuteList.indexOf(arr[4] + '分')
    console.log('this.state :>> ', arr, selectIndexList)
    this.setState({
      selectIndexList,
      yearList,
      monthLsit,
      dayList,
      hourList,
      minuteList,
      year,
      month,
      day,
      hour,
      minute,
      fmtInitValue: fmtInitValue
    })
  }
  // 打开时间选择的模态框 - 根据当前时间初始化picker-view的数据
  openModal = () => {
    const { current, fmtInitValue } = this.state
    const selectIndexList = []
    const arr = getArrWithTime(current || fmtInitValue || getDate()) //优先当前选择的值，其次默认值，其次当前值
    const { yearList, monthLsit, dayList, hourList, minuteList } = getPickerViewList()
    const [year, month, day, hour, minute] = arr

    //根据arr  数据索引
    selectIndexList[0] = yearList.indexOf(arr[0] + '年')
    selectIndexList[1] = monthLsit.indexOf(arr[1] + '月')
    selectIndexList[2] = dayList.indexOf(arr[2] + '日')
    selectIndexList[3] = hourList.indexOf(arr[3] + '点')
    selectIndexList[4] = minuteList.indexOf(arr[4] + '分')
    console.log('this.state :>> ', arr, selectIndexList)
    this.setState({
      selectIndexList,
      visible: true,
      yearList,
      monthLsit,
      dayList,
      hourList,
      minuteList,
      year,
      month,
      day,
      hour,
      minute
    })
  }
  // 取消
  cancelHandel = () => {
    this.setState({
      visible: false,
      hasChange: false
    })

    const { year, month, day, hour, minute } = this.state
    const current = formatDate(year, month, day, hour, minute)

    this.props.onCancel && this.props.onCancel({ current })
  }
  // 确定
  okHandel = () => {
    const { year, month, day, hour, minute } = this.state
    const current = formatDate(year, month, day)
    let date = current.substring(0, 10)
    this.setState(
      {
        current: current,
        hasChange: false,
        visible: false
      },
      () => {
        this.props.onOk && this.props.onOk({ current: date })
      }
    )
  }
  // 切换
  changeHandel = (e) => {
    const selectIndexList = e.detail.value
    const [yearIndex, monthIndex, dayIndex, hourIndex, minuteIndex] = selectIndexList
    const { yearList, monthLsit, dayList, hourList, minuteList } = this.state
    const yearStr = yearList[yearIndex]
    const monthStr = monthLsit[monthIndex]
    const dayStr = dayList[dayIndex]
    const hourStr = hourList[hourIndex]
    const minuteStr = minuteList[minuteIndex]
    const year = Number(yearStr.substr(0, yearStr.length - 1))
    const month = Number(monthStr.substr(0, monthStr.length - 1))
    const day = Number(dayStr.substr(0, dayStr.length - 1))
    //const hour = Number(hourStr.substr(0, hourStr.length - 1))
    //const minute = Number(minuteStr.substr(0, minuteStr.length - 1))

    console.log('year,month,day,hour :>> ', year, month, day)
    // 更新年、天数
    const newDayList = getDayList(year, month)
    console.log('newDayList :>> ', newDayList)
    this.setState({
      dayList: newDayList,
      year,
      month,
      day,
      //hour,
      //minute,
      hasChange: true,
      selectIndexList: selectIndexList
    })
  }
  // 清除数据
  clear = () => {
    this.setState({
      current: ''
    })
    this.props.onClear && this.props.onClear({ current: '' })
  }
  render() {
    let { visible, current, yearList, monthLsit, dayList, hourList, minuteList, selectIndexList } =
      this.state
    let { placeholder = '请选择游玩时间' } = this.props
    return (
      <View className='cu-form'>
        <View className='picker' onClick={this.openModal}>
          {current.substring(0, 10) || placeholder}
        </View>
        {visible && (
          <View className={`cu-modal bottom-modal ${visible ? 'show' : ''}`}>
            <View className='cu-dialog bg-white'>
              <View className='cu-bar flex justify-between items-center shadow'>
                <View onClick={this.cancelHandel} style={{ display: 'flex' }} className=' padding-sm text-orange  text-xl'>
                  取消
                </View>
                <View onClick={this.okHandel} style={{ display: 'flex' }} className=' padding-sm text-cyan text-xl'>
                  确定
                </View>
              </View>
              <PickerView style={{ height: '40vh', width: '100%' }} indicatorStyle='height:50px' value={selectIndexList} onChange={this.changeHandel}>
                <PickerViewColumn>
                  {yearList.length &&
                    yearList.map((item) => (
                      <View key={item} className='text-bold'>
                        {item}
                      </View>
                    ))}
                </PickerViewColumn>
                <PickerViewColumn>
                  {monthLsit.length &&
                    monthLsit.map((item) => (
                      <View key={item} className='text-center'>
                        {item}
                      </View>
                    ))}
                </PickerViewColumn>
                {/*日*/}
                <PickerViewColumn>
                  {dayList.length &&
                    dayList.map((item) => (
                      <View key={item} className='text-center'>
                        {item}
                      </View>
                    ))}
                </PickerViewColumn>
                {/*时*/}
                {/* <PickerViewColumn>
                  {hourList.length &&
                    hourList.map((item) => (
                      <View key={item} className='text-center'>
                        {item}
                      </View>
                    ))}
                </PickerViewColumn> */}
                {/*分*/}
                {/* <PickerViewColumn>
                {minuteList.length &&
                  minuteList.map((item) => (
                    <View key={item} className='text-center'>
                      {item}
                    </View>
                  ))}
              </PickerViewColumn> */}
              </PickerView>
            </View>
          </View>
        )}
      </View>
    )
  }
}

// DateTimePicker.prototype = {
//   initValue: PropTypes.string, //初始化时间
//   onClear: PropTypes.func, //清除选择的时间触发
//   onCancel: PropTypes.func, //时间picker 取消时触发
//   onOk: PropTypes.func //时间picker 确定时触发
// }
