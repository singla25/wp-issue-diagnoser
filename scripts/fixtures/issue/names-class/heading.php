<?php

namespace Sample_Elementor;

use Elementor\Controls_Manager;
use Elementor\Core\Schemes\Color as Scheme_Color;

if ( ! defined( 'ABSPATH' ) ) { exit; }

class Sample_Heading_Tweaks extends Sample_Base {

	private static $held = null;

	public static function get() {
		if ( null === self::$held ) {
			self::$held = new static();
		}

		return self::$held;
	}

	public function boot() {
		add_action( 'elementor/element/heading/section_title_style/before_section_end', [
			$this,
			'sample_before_end',
		] );

		// a second, single-line registration on a public Elementor hook
		add_action( 'elementor/element/heading/section_title_style/after_section_end', [ $this, 'sample_after_end' ] );
		// (nothing else is registered here)
		// (this file is made up for a test)
	}

	/**
	 * A made-up method for a test fixture.
	 */
	public function sample_before_end( $element ) {
		$settings = [
			'label' => 'Sample colour',
			'kind'  => 'demo',
		];

		// the control below is a made-up example
		$element->add_control( 'sample_colour', [
			'label'     => $settings['label'],
			'type'      => Controls_Manager::COLOR,
			'scheme'    => [
				'type'  => Scheme_Color::get_type(),
				'value' => Scheme_Color::COLOR_1,
			],
			'selectors' => [
				'{{WRAPPER}} .sample-title' => 'color: {{VALUE}};',
			],
		] );

		return $settings;
	}

}
