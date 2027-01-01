Pod::Spec.new do |s|
  s.name           = 'KeySound'
  s.version        = '1.0.0'
  s.summary        = "The iPhone keyboard's click, for keys the app draws"
  s.license        = 'AGPL-3.0'
  s.author         = 'Codex Memoria'
  s.homepage       = 'https://github.com/Codex-Memoria/scorify'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = '**/*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
