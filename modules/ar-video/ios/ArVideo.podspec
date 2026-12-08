Pod::Spec.new do |s|
  s.name           = 'ArVideo'
  s.version        = '1.0.0'
  s.summary        = 'ARKit image tracking with anchored video playback'
  s.description    = 'Tracks reference images loaded at runtime and plays a remote video anchored on top of them'
  s.author         = ''
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = {
    :ios => '16.4'
  }
  s.source         = { git: '' }
  s.static_framework = true
  s.frameworks     = 'ARKit', 'SceneKit', 'AVFoundation'

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
