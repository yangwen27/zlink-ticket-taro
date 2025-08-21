import CustomBar from '@components/CustomBar'
import Loading from '@components/Loading'
import PageFooter from '@components/pageFooter'
import { Text, View, Input } from '@tarojs/components'
import React, { Component} from 'react'
import { getCurrentInstance, showToast} from '@tarojs/taro'
import { request} from '@utils/request'
export default  class NumberInput  extends Component {
   constructor(args) {
       super(args);
       this.state={
        value:1,
       }
   }
  static options = {
    addGlobalClass: true
  }
  static getDerivedStateFromProps(nextProps, prevState) {
    // 如果不需要更新，返回null
    return nextProps
  }
  minus=()=>{
    let {value}=this.state
    if(value>1){
      this.setState({
        value:value-1
      })
    }
  }
  plus=()=>{
    let {value}=this.state
    this.setState({
      value:value+1
    })
  }
   render(){
    let { value, name, classs, inputClass, remarks, className } = this.state
     return (
       <View className={`flex ${className}`}>
         <Text className='cu-tag padding-lr' onClick={this.minus}>
           -
         </Text>
         <Input name={name} value={value} className={inputClass || ''} />
         <Text className=' cu-tag padding-lr' onClick={this.plus}>
           +
         </Text>
       </View>
     )
   }
}